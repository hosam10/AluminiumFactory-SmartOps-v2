import { SheetModal } from '@/components/sheet-modal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useLanguage, Language } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

export function LanguageSwitcher() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { language, setLanguage, t } = useLanguage();
  const [modalVisible, setModalVisible] = useState(false);

  const languages: { code: Language; name: string; flag: string }[] = [
    { code: 'he', name: 'עברית', flag: '🇮🇱' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
  ];

  const currentLanguage = languages.find(l => l.code === language) || languages[0];

  const handleLanguageChange = async (lang: Language) => {
    await setLanguage(lang);
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.switcher, { borderColor: colors.icon + '40', backgroundColor: colors.tint + '10' }]}
        onPress={() => setModalVisible(true)}
      >
        <ThemedText style={styles.flag}>{currentLanguage.flag}</ThemedText>
        <ThemedText style={[styles.languageText, { color: colors.tint }]}>
          {currentLanguage.name}
        </ThemedText>
        <IconSymbol name="chevron.down" size={16} color={colors.icon} />
      </TouchableOpacity>

      <SheetModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={t('lang.selectLanguage')}
        size="compact"
      >
        <ThemedView style={styles.modalBody}>
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.languageOption,
                {
                  backgroundColor: language === lang.code ? colors.tint + '20' : 'transparent',
                  borderColor: language === lang.code ? colors.tint : colors.icon + '30',
                },
              ]}
              onPress={() => handleLanguageChange(lang.code)}
            >
              <ThemedText style={styles.flag}>{lang.flag}</ThemedText>
              <ThemedText
                style={[
                  styles.languageOptionText,
                  { color: language === lang.code ? colors.tint : colors.text },
                ]}
              >
                {lang.name}
              </ThemedText>
              {language === lang.code && (
                <IconSymbol name="chevron.right" size={20} color={colors.tint} />
              )}
            </TouchableOpacity>
          ))}
        </ThemedView>
      </SheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  switcher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  flag: {
    fontSize: 20,
  },
  languageText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalBody: {
    paddingTop: 4,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  languageOptionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
});
