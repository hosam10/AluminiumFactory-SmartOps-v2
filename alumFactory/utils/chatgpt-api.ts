/**
 * OpenAI ChatGPT API integration
 * Uses OpenAI's API to generate conversational responses
 */

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';

export interface ChatGPTResponse {
  content: string;
  error?: string;
}

/**
 * Call OpenAI ChatGPT API to generate a response
 */
export const callChatGPT = async (
  query: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<ChatGPTResponse> => {
  // Check if API key is configured
  if (!OPENAI_API_KEY) {
    return {
      content: "ChatGPT API key is not configured. Please add EXPO_PUBLIC_OPENAI_API_KEY to your .env file.",
      error: 'API key not configured',
    };
  }

  try {
    const messages = [
      {
        role: 'system' as const,
        content: 'You are ChatGPT, a helpful AI assistant. Provide clear, concise, and accurate responses to user questions. Be conversational, friendly, and informative. If you don\'t know something, say so honestly.',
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
  searchResults?: Array<{ title: string; snippet: string; link: string }>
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

  return await callChatGPT(enhancedQuery);
};
