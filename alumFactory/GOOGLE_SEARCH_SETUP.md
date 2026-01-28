# Google Search Setup Guide

This guide will help you set up Google Custom Search API for the search feature.

## Step 1: Get Google API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Custom Search API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Custom Search API"
   - Click "Enable"

4. Create credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "API Key"
   - Copy your API key

## Step 2: Create Custom Search Engine

1. Go to [Google Programmable Search Engine](https://programmablesearchengine.google.com/)
2. Click "Add" to create a new search engine
3. In "Sites to search", enter: `*` (this allows searching the entire web)
4. Give it a name (e.g., "My Web Search")
5. Click "Create"
6. Click "Control Panel" for your search engine
7. Under "Basics", find your **Search Engine ID (CX)** and copy it

## Step 3: Configure Your App

1. Create or edit `.env` file in your project root:

```env
EXPO_PUBLIC_GOOGLE_API_KEY=your_api_key_here
EXPO_PUBLIC_GOOGLE_SEARCH_ENGINE_ID=your_search_engine_id_here
```

2. Replace:
   - `your_api_key_here` with your API key from Step 1
   - `your_search_engine_id_here` with your Search Engine ID from Step 2

3. Restart your Expo development server:
   ```bash
   npm start
   ```

## Step 4: Test

1. Open the Search tab in your app
2. Type a search query (e.g., "React Native")
3. You should see Google search results!

## Important Notes

- **Free Tier**: Google Custom Search API provides 100 free searches per day
- **Billing**: For more searches, you'll need to enable billing in Google Cloud Console
- **Security**: Never commit your `.env` file to version control (it's already in `.gitignore`)

## Troubleshooting

### "Google Search API is not configured"
- Make sure your `.env` file exists in the project root
- Check that variable names start with `EXPO_PUBLIC_`
- Restart your Expo server after adding environment variables

### "API key not valid"
- Verify your API key is correct
- Make sure Custom Search API is enabled in Google Cloud Console
- Check that your API key has the correct permissions

### "Search Engine ID not found"
- Verify your Search Engine ID (CX) is correct
- Make sure you created the search engine with `*` to search the entire web
