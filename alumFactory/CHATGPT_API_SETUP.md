# ChatGPT API Setup Guide

## Quick Setup (2 minutes)

### Step 1: Add API Key to .env File

1. Open or create `.env` file in your project root (same folder as `package.json`)

2. Add this line:
```env
EXPO_PUBLIC_OPENAI_API_KEY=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
```

3. **Restart your Expo server**:
   ```bash
   # Stop current server (Ctrl+C)
   npm start
   ```

### Step 2: Test It!

1. Open your app
2. Go to Search tab
3. Ask a question like "What is React Native?"
4. You should get a ChatGPT response! 🎉

## How It Works

- **ChatGPT API**: Generates intelligent, conversational responses
- **Optional Web Search**: If Google Search API is also configured, ChatGPT will use web results for more accurate answers
- **Fallback**: If ChatGPT API fails, it falls back to web search or basic responses

## API Key Security

⚠️ **Important**: 
- Never commit your `.env` file to Git (it's already in `.gitignore`)
- Don't share your API key publicly
- If your key is exposed, regenerate it at: https://platform.openai.com/api-keys

## Cost Information

### ChatGPT API Pricing (GPT-3.5-turbo):
- **Input**: ~$0.50 per 1M tokens
- **Output**: ~$1.50 per 1M tokens
- **Example**: 1000 questions ≈ $0.01-0.05 (very cheap!)

### Free Credits:
- New OpenAI accounts get $5 free credit
- Enough for thousands of requests!

## Troubleshooting

### "ChatGPT API key is not configured"
- Make sure `.env` file exists in project root
- Variable must start with `EXPO_PUBLIC_`
- Restart Expo server after adding the key

### "Error connecting to ChatGPT"
- Check your internet connection
- Verify API key is correct
- Check OpenAI service status: https://status.openai.com/

### "Insufficient quota"
- You've used your free credits
- Add payment method at: https://platform.openai.com/account/billing

## Advanced: Combine with Web Search

For best results, also configure Google Search API:
```env
EXPO_PUBLIC_OPENAI_API_KEY=your_chatgpt_key
EXPO_PUBLIC_GOOGLE_API_KEY=your_google_key
EXPO_PUBLIC_GOOGLE_SEARCH_ENGINE_ID=your_search_engine_id
```

This gives ChatGPT access to real-time web information!

## Need Help?

If you encounter any issues, check:
1. API key is correct in `.env`
2. Server was restarted
3. Internet connection is working
4. OpenAI account has credits
