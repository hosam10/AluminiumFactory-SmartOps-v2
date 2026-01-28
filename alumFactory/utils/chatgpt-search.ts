/**
 * ChatGPT-like search assistant
 * Combines web search with conversational AI responses
 */

import { GoogleSearchResult, searchGoogle } from './google-search';

export interface ChatGPTMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: GoogleSearchResult[];
}

/**
 * Provide a basic fallback response when API is not available
 */
const getFallbackResponse = (query: string): { content: string; sources: GoogleSearchResult[] } => {
  const queryLower = query.toLowerCase().trim();
  
  // Common knowledge responses for popular questions
  const knowledgeBase: Record<string, string> = {
    'react native': 'React Native is an open-source mobile application framework created by Meta (formerly Facebook). It allows developers to build mobile apps using JavaScript and React, sharing code between iOS and Android platforms. React Native uses native components, providing a near-native performance experience.',
    'what is react native': 'React Native is an open-source mobile application framework created by Meta (formerly Facebook). It allows developers to build mobile apps using JavaScript and React, sharing code between iOS and Android platforms. React Native uses native components, providing a near-native performance experience.',
    'javascript': 'JavaScript is a high-level, interpreted programming language that is one of the core technologies of the World Wide Web. It enables interactive web pages and is an essential part of web applications. JavaScript is also used in server-side development (Node.js) and mobile app development (React Native).',
    'what is javascript': 'JavaScript is a high-level, interpreted programming language that is one of the core technologies of the World Wide Web. It enables interactive web pages and is an essential part of web applications. JavaScript is also used in server-side development (Node.js) and mobile app development (React Native).',
    'python': 'Python is a high-level, interpreted programming language known for its simplicity and readability. It\'s widely used in web development, data science, artificial intelligence, scientific computing, and automation. Python emphasizes code readability and allows developers to express concepts in fewer lines of code.',
    'what is python': 'Python is a high-level, interpreted programming language known for its simplicity and readability. It\'s widely used in web development, data science, artificial intelligence, scientific computing, and automation. Python emphasizes code readability and allows developers to express concepts in fewer lines of code.',
  };

  // Check if we have a knowledge base answer
  for (const [key, answer] of Object.entries(knowledgeBase)) {
    if (queryLower.includes(key)) {
      return {
        content: answer + '\n\nNote: For more detailed and up-to-date information, please configure the Google Search API. You can also search the web directly by clicking the button below.',
        sources: [],
      };
    }
  }

  // Generic fallback response
  return {
    content: `I understand you're asking about "${query}". To provide you with accurate and up-to-date information, I need access to web search. 

Currently, the Google Search API is not configured. Here are your options:

1. **Configure Google Search API** (recommended for best experience):
   - Get API key from: https://console.cloud.google.com/apis/credentials
   - Create Search Engine: https://programmablesearchengine.google.com/
   - Add keys to .env file and restart server

2. **Search on Google directly** - Click the button below to open Google search in your browser.

Once configured, I'll be able to search the web and provide you with comprehensive, real-time answers to your questions!`,
    sources: [],
  };
};

/**
 * Generate a ChatGPT-like response based on web search results
 */
export const generateChatGPTResponse = async (
  query: string
): Promise<{ content: string; sources: GoogleSearchResult[]; error?: string }> => {
  // First, perform web search
  const searchResponse = await searchGoogle(query, 5);

  if (!searchResponse.success) {
    // Provide fallback response instead of just an error
    const fallback = getFallbackResponse(query);
    return {
      ...fallback,
      error: searchResponse.error,
    };
  }

  if (searchResponse.results.length === 0) {
    return {
      content: `I searched for "${query}" but couldn't find any relevant results. Could you try rephrasing your question or using different keywords?`,
      sources: [],
    };
  }

  // Synthesize a conversational response from search results
  const results = searchResponse.results;
  let response = '';

  // Analyze the query to determine response style
  const isQuestion = query.trim().endsWith('?');
  const queryLower = query.toLowerCase();

  if (isQuestion || queryLower.includes('what') || queryLower.includes('who') || queryLower.includes('when') || queryLower.includes('where') || queryLower.includes('why') || queryLower.includes('how')) {
    // Question format - provide direct answer
    response = `Based on my search, `;
    
    // Extract key information from top results
    const topResult = results[0];
    if (topResult.snippet) {
      // Use the snippet as the basis for the answer
      response += topResult.snippet;
      
      // Add more context from other results if available
      if (results.length > 1 && results[1].snippet) {
        response += ` Additionally, ${results[1].snippet.substring(0, 150)}...`;
      }
    } else {
      response += `I found information about "${topResult.title}". `;
      if (results.length > 1) {
        response += `There are ${results.length} relevant sources available.`;
      }
    }
  } else {
    // General search - provide summary
    response = `I found ${results.length} result${results.length > 1 ? 's' : ''} for "${query}":\n\n`;
    
    // Summarize top results
    results.slice(0, 3).forEach((result, index) => {
      response += `${index + 1}. **${result.title}**\n`;
      if (result.snippet) {
        response += `   ${result.snippet.substring(0, 200)}${result.snippet.length > 200 ? '...' : ''}\n`;
      }
      response += `   Source: ${result.displayLink}\n\n`;
    });
    
    if (results.length > 3) {
      response += `And ${results.length - 3} more result${results.length - 3 > 1 ? 's' : ''} available.`;
    }
  }

  // Add a helpful closing
  response += `\n\nYou can click on any of the sources below to learn more.`;

  return {
    content: response,
    sources: results,
  };
};
