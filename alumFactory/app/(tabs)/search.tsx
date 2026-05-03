import { LanguageSwitcher } from '@/components/language-switcher';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useData } from '@/contexts/data-context';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { buildProductCatalogContext } from '@/utils/build-product-catalog-context';
import { callChatGPT } from '@/utils/chatgpt-api';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  error?: string;
}

export default function SearchScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t, language } = useLanguage();
  const { products } = useData();
  const isRtl = language === 'he';

  const productCatalogContext = useMemo(
    () => buildProductCatalogContext(products, language),
    [products, language]
  );

  const handleBack = () => {
    const r = router as { canGoBack?: () => boolean };
    const can = typeof r.canGoBack === 'function' ? r.canGoBack() : false;
    if (can) {
      router.back();
    } else {
      router.replace('/(tabs)/dashboard' as any);
    }
  };
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');

  useEffect(() => {
    // Add welcome message on mount
    setMessages([
      {
        id: '1',
        type: 'assistant',
        content: t('search.welcome'),
        timestamp: new Date(),
      },
    ]);
  }, [t]);

  useEffect(() => {
    // Scroll to bottom when new messages are added
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const handleSend = async () => {
    const query = inputText.trim();
    if (!query || isSearching) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: query,
      timestamp: new Date(),
    };

    const conversationHistory = messages
      .filter((m) => m.id !== '1' && (m.type === 'user' || m.type === 'assistant'))
      .map((m) => ({ role: m.type, content: m.content }));

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsSearching(true);

    const chatGPTResponse = await callChatGPT(query, conversationHistory, {
      productCatalogContext,
      language: language === 'he' ? 'he' : 'en',
    });

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'assistant',
      content: chatGPTResponse.content,
      timestamp: new Date(),
      error: chatGPTResponse.error,
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setIsSearching(false);
  };





  // Set RTL for Hebrew
  React.useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <View style={[styles.headerBar, isRtl ? { flexDirection: 'row-reverse' as const } : undefined]}>
          <TouchableOpacity
            onPress={handleBack}
            style={[styles.backButton, { borderColor: colors.icon + '35', backgroundColor: colors.background }]}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
          >
            <IconSymbol name={isRtl ? 'chevron.right' : 'chevron.left'} size={22} color={colors.tint} />
            <ThemedText style={[styles.backLabel, { color: colors.text }]}>{t('common.back')}</ThemedText>
          </TouchableOpacity>
          <LanguageSwitcher />
        </View>
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>{t('search.title')}</ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.text }]}>{t('search.subtitle')}</ThemedText>
      </ThemedView>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((message) => (
            <View key={message.id} style={styles.messageWrapper}>
              {message.type === 'user' ? (
                <View style={[styles.message, styles.userMessage, { backgroundColor: colors.tint + '20' }]}>
                  <ThemedText style={styles.messageText}>{message.content}</ThemedText>
                </View>
              ) : (
                <View style={styles.assistantContainer}>
                  <View style={[styles.message, styles.assistantMessage, { backgroundColor: backgroundColor }]}>
                    <ThemedText style={styles.messageText} selectable>
                      {message.content.split('\n').map((line, i, arr) => (
                        <React.Fragment key={i}>
                          {line}
                          {i < arr.length - 1 && '\n'}
                        </React.Fragment>
                      ))}
                    </ThemedText>
                    {message.error && message.error !== 'quota_exceeded' && message.error !== 'invalid_api_key' && (
                      <View style={[styles.errorCard, { backgroundColor: colors.tint + '10', borderColor: colors.tint + '30', marginTop: 12 }]}>
                        <ThemedText style={[styles.errorText, { color: colors.tint }]}>
                          Setup Required
                        </ThemedText>
                        <ThemedText style={styles.errorHint}>
                          To use ChatGPT, add your API key to .env file:
                          {'\n\n'}EXPO_PUBLIC_OPENAI_API_KEY=your_api_key_here
                          {'\n\n'}Then restart your Expo server.
                        </ThemedText>
                      </View>
                    )}
                  </View>
                </View>
              )}
            </View>
          ))}
          {isSearching && (
            <View style={styles.assistantContainer}>
              <View style={[styles.message, styles.assistantMessage, { backgroundColor: backgroundColor }]}>
                <ThemedText style={styles.messageText}>
                  {language === 'he' ? 'מחפש...' : 'Searching...'}
                </ThemedText>
              </View>
            </View>
          )}
        </ScrollView>

        <ThemedView style={[styles.inputContainer, { borderTopColor: colors.icon + '20' }]}>
          <View style={[styles.inputWrapper, { borderColor: colors.icon + '40', backgroundColor: backgroundColor }]}>
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={inputText}
              onChangeText={setInputText}
              placeholder={t('search.placeholder')}
              placeholderTextColor={iconColor}
              multiline
              maxLength={500}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={!inputText.trim() || isSearching}
              style={[
                styles.sendButton,
                {
                  backgroundColor: inputText.trim() && !isSearching ? colors.tint : colors.icon + '30',
                },
              ]}
            >
              <IconSymbol
                name="arrow.up.circle.fill"
                size={28}
                color={inputText.trim() && !isSearching ? '#fff' : iconColor}
              />
            </TouchableOpacity>
          </View>
        </ThemedView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 52,
    paddingBottom: 16,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  backLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.72,
  },
  keyboardView: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 20,
  },
  messageWrapper: {
    marginBottom: 16,
  },
  message: {
    padding: 14,
    borderRadius: 16,
    maxWidth: '85%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    borderTopRightRadius: 4,
  },
  assistantContainer: {
    alignSelf: 'flex-start',
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    borderTopLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  sourcesContainer: {
    marginTop: 16,
    gap: 10,
  },
  sourcesTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sourceCard: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  sourceTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 20,
  },
  sourceLink: {
    fontSize: 12,
    marginBottom: 6,
    fontWeight: '500',
  },
  sourceSnippet: {
    fontSize: 12,
    opacity: 0.7,
    lineHeight: 16,
  },
  errorCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorHint: {
    fontSize: 12,
    opacity: 0.7,
    lineHeight: 18,
    marginBottom: 12,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  inputContainer: {
    padding: 16,
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1.5,
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
