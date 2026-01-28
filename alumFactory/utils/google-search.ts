/**
 * Google Custom Search API integration
 * 
 * To use this, you need to:
 * 1. Get a Google API key from: https://console.cloud.google.com/apis/credentials
 * 2. Create a Custom Search Engine at: https://programmablesearchengine.google.com/
 * 3. Get your Search Engine ID (CX)
 * 4. Add to your .env file:
 *    EXPO_PUBLIC_GOOGLE_API_KEY=your_api_key_here
 *    EXPO_PUBLIC_GOOGLE_SEARCH_ENGINE_ID=your_search_engine_id_here
 */

const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_API_KEY || '';
const SEARCH_ENGINE_ID = process.env.EXPO_PUBLIC_GOOGLE_SEARCH_ENGINE_ID || '';

export interface GoogleSearchResult {
  title: string;
  link: string;
  snippet: string;
  displayLink: string;
}

export interface GoogleSearchResponse {
  success: boolean;
  results: GoogleSearchResult[];
  totalResults?: string;
  error?: string;
}

export const searchGoogle = async (query: string, numResults: number = 10): Promise<GoogleSearchResponse> => {
  // Check if API credentials are configured
  if (!GOOGLE_API_KEY || !SEARCH_ENGINE_ID) {
    return {
      success: false,
      results: [],
      error: 'Google Search API is not configured. Please add EXPO_PUBLIC_GOOGLE_API_KEY and EXPO_PUBLIC_GOOGLE_SEARCH_ENGINE_ID to your .env file.',
    };
  }

  try {
    const url = `https://www.googleapis.com/customsearch/v1?key=${GOOGLE_API_KEY}&cx=${SEARCH_ENGINE_ID}&q=${encodeURIComponent(query)}&num=${numResults}`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return {
        success: false,
        results: [],
        error: data.error.message || 'Google Search API error',
      };
    }

    if (!data.items || data.items.length === 0) {
      return {
        success: true,
        results: [],
        totalResults: data.searchInformation?.totalResults || '0',
      };
    }

    const results: GoogleSearchResult[] = data.items.map((item: any) => ({
      title: item.title || 'No title',
      link: item.link || '',
      snippet: item.snippet || 'No description available',
      displayLink: item.displayLink || new URL(item.link || '').hostname,
    }));

    return {
      success: true,
      results,
      totalResults: data.searchInformation?.totalResults || String(results.length),
    };
  } catch (error: any) {
    console.error('Google Search error:', error);
    return {
      success: false,
      results: [],
      error: error.message || 'Failed to perform Google search',
    };
  }
};
