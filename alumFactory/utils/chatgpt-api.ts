/**
 * OpenAI ChatGPT API integration
 * Uses OpenAI's API to generate conversational responses
 */

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';

export interface ChatGPTResponse {
  content: string;
  error?: string;
}

export interface CallChatGPTOptions {
  /** טקסט מסודר של מוצרי המשתמש — נשלח ב־system prompt */
  productCatalogContext?: string;
  language?: 'he' | 'en';
}

/**
 * Call OpenAI ChatGPT API to generate a response
 */
export const callChatGPT = async (
  query: string,
  conversationHistory: { role: 'user' | 'assistant'; content: string }[] = [],
  options?: CallChatGPTOptions
): Promise<ChatGPTResponse> => {
  // Check if API key is configured
  if (!OPENAI_API_KEY) {
    return {
      content: "ChatGPT API key is not configured. Please add EXPO_PUBLIC_OPENAI_API_KEY to your .env file.",
      error: 'API key not configured',
    };
  }

  try {
    const lang = options?.language ?? 'en';
    const langRule =
      lang === 'he'
        ? 'Answer in Hebrew when the user writes in Hebrew; match the user\'s language otherwise.'
        : 'Answer in English when the user writes in English; match the user\'s language otherwise.';

    let systemContent =
      'You are a helpful AI assistant for AlumFactory (aluminum / windows factory software). ' +
      'Give clear, concise, accurate answers. Be friendly. If you lack information, say so honestly.\n' +
      langRule;

    if (options?.productCatalogContext?.trim()) {
      systemContent +=
        '\n\n--- User product catalog (authoritative for questions about THEIR products, SKUs, prices, categories) ---\n' +
        options.productCatalogContext.trim() +
        '\n--- End catalog ---\n' +
        'For questions about this user\'s products, rely ONLY on the catalog above. If a product is not listed, say it does not appear in their catalog. ' +
        'You may still give general industry advice when not specific to their list.';
    }

    const messages = [
      {
        role: 'system' as const,
        content: systemContent,
      },
      ...conversationHistory,
      {
        role: 'user' as const,
        content: query,
      },
    ];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data.error?.message || 'Failed to get response from ChatGPT';
      
      // Check for quota/billing errors
      if (errorMessage.includes('quota') || errorMessage.includes('billing') || errorMessage.includes('exceeded')) {
        return {
          content: `⚠️ Quota Exceeded: Your OpenAI account has no credits remaining.\n\nTo fix this:\n1. Go to https://platform.openai.com/account/billing\n2. Add a payment method\n3. Add credits to your account\n\nOr get a new API key with credits at: https://platform.openai.com/api-keys`,
          error: 'quota_exceeded',
        };
      }
      
      // Check for invalid API key
      if (errorMessage.includes('Invalid API key') || errorMessage.includes('Incorrect API key')) {
        return {
          content: `❌ Invalid API Key: Your API key is not valid.\n\nTo fix this:\n1. Go to https://platform.openai.com/api-keys\n2. Create a new API key\n3. Update EXPO_PUBLIC_OPENAI_API_KEY in your .env file\n4. Restart Expo server`,
          error: 'invalid_api_key',
        };
      }
      
      return {
        content: `Error: ${errorMessage}\n\nFor help, visit: https://platform.openai.com/docs/guides/error-codes`,
        error: errorMessage,
      };
    }

    if (!data.choices || data.choices.length === 0) {
      return {
        content: 'No response generated. Please try again.',
        error: 'No response from API',
      };
    }

    return {
      content: data.choices[0].message.content.trim(),
    };
  } catch (error: any) {
    console.error('ChatGPT API error:', error);
    return {
      content: `Error connecting to ChatGPT: ${error.message || 'Unknown error'}. Please check your internet connection and API key.`,
      error: error.message || 'Network error',
    };
  }
};

/**
 * Generate ChatGPT response with web search context
 * This combines ChatGPT with web search results for better answers
 */
export const generateChatGPTWithSearch = async (
  query: string,
  searchResults?: { title: string; snippet: string; link: string }[]
): Promise<ChatGPTResponse> => {
  // Build context from search results if available
  let context = '';
  if (searchResults && searchResults.length > 0) {
    context = '\n\nHere is some information from web search:\n';
    searchResults.slice(0, 3).forEach((result, index) => {
      context += `${index + 1}. ${result.title}: ${result.snippet}\n`;
    });
    context += '\nUse this information to provide a comprehensive answer.';
  }

  const enhancedQuery = query + context;

  return await callChatGPT(enhancedQuery, [], undefined);
};
