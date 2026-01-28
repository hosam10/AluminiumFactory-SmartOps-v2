# Google Search API Setup Guide - Free & Paid Options

## Is Google Search API Free?

**Yes, but with limitations:**

- ✅ **Free Tier**: 100 free searches per day
- 💰 **Paid**: After 100 searches/day, you pay per search
- 📊 **Pricing**: Approximately $5 per 1,000 searches after free tier

## Step-by-Step Setup (FREE)

### Step 1: Create Google Cloud Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account (or create one)
3. **Important**: Google gives you $300 free credit for new accounts!

### Step 2: Create a Project

1. Click the project dropdown at the top
2. Click "New Project"
3. Name it (e.g., "My Search App")
4. Click "Create"
5. Wait a few seconds, then select your new project

### Step 3: Enable Custom Search API

1. Go to [APIs & Services > Library](https://console.cloud.google.com/apis/library)
2. Search for "Custom Search API"
3. Click on "Custom Search API"
4. Click the blue "Enable" button
5. Wait for it to enable (takes a few seconds)

### Step 4: Create API Key

1. Go to [APIs & Services > Credentials](https://console.cloud.google.com/apis/credentials)
2. Click "+ CREATE CREDENTIALS" at the top
3. Select "API key"
4. Your API key will be created! **Copy it immediately**
5. (Optional) Click "Restrict key" to secure it:
   - Under "API restrictions", select "Restrict key"
   - Choose "Custom Search API"
   - Click "Save"

### Step 5: Create Custom Search Engine

1. Go to [Google Programmable Search Engine](https://programmablesearchengine.google.com/)
2. Click "Add" button
3. Fill in:
   - **Sites to search**: Enter `*` (asterisk) - this searches the entire web
   - **Name**: Give it a name (e.g., "My Web Search")
4. Click "Create"
5. Click "Control Panel" for your search engine
6. Under "Basics", find your **Search Engine ID (CX)** - **Copy this!**

### Step 6: Add to Your App

1. Create or edit `.env` file in your project root (same folder as `package.json`)

2. Add these lines:
```env
EXPO_PUBLIC_GOOGLE_API_KEY=your_api_key_here
EXPO_PUBLIC_GOOGLE_SEARCH_ENGINE_ID=your_search_engine_id_here
```

3. Replace:
   - `your_api_key_here` with the API key from Step 4
   - `your_search_engine_id_here` with the Search Engine ID from Step 5

4. **Restart your Expo server**:
   ```bash
   # Stop the current server (Ctrl+C)
   npm start
   ```

### Step 7: Test It!

1. Open your app
2. Go to the Search tab
3. Type a query like "React Native"
4. You should see search results! 🎉

## Free Alternatives (No API Keys Needed)

If you want to avoid API setup, here are free alternatives:

### Option 1: DuckDuckGo API (100% Free, No Key Required)
- No API key needed
- No rate limits
- Free forever
- I can help you integrate this if you want!

### Option 2: Bing Web Search API
- Free tier: 1,000 searches/month
- Requires API key (but easier setup)

### Option 3: SerpAPI
- Free tier: 100 searches/month
- Requires API key

## Cost Breakdown

### Google Custom Search API:
- **Free**: 100 searches/day
- **Paid**: ~$5 per 1,000 searches after free tier
- **Example**: 500 searches/day = ~$60/month

### Recommendation:
- For **personal use**: 100 free searches/day is usually enough
- For **production apps**: Consider DuckDuckGo (free) or monitor usage

## Troubleshooting

### "API key not valid"
- Make sure you copied the entire key
- Check that Custom Search API is enabled
- Wait a few minutes after creating the key

### "Search Engine ID not found"
- Make sure you used `*` (asterisk) when creating the search engine
- Copy the entire Search Engine ID (CX)

### "Quota exceeded"
- You've used your 100 free searches for the day
- Wait until tomorrow, or set up billing for more searches

### Environment variables not working
- Make sure file is named `.env` (not `.env.txt`)
- Variables must start with `EXPO_PUBLIC_`
- Restart Expo server after adding variables
- Check that file is in project root (same folder as `package.json`)

## Security Tips

1. **Never commit `.env` file** to Git (it's already in `.gitignore`)
2. **Restrict your API key** to only Custom Search API
3. **Monitor usage** in Google Cloud Console
4. **Set up billing alerts** if you enable paid tier

## Need Help?

If you want me to:
- Set up DuckDuckGo (100% free, no keys)
- Help troubleshoot your setup
- Add more features

Just let me know! 🚀
