# Google AI (Gemini) Setup Guide - FREE API

## 🆓 Why Google AI Gemini?

- **Completely FREE** with generous limits (15 requests/minute, 1M tokens/day)
- **Excellent quality** for legal and business content
- **No credit card required**
- **Simple setup** - just need a Google account

## 🚀 Quick Setup (5 minutes)

### Step 1: Get Your FREE API Key

1. **Go to**: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. **Sign in** with your Google account
3. **Click**: "Create API Key" button
4. **Copy** the generated key (starts with `AIza...`)

### Step 2: Add to Your Environment

1. **Open** your `.env.local` file
2. **Add** this line:
   ```
   GOOGLE_AI_API_KEY=AIzaSyBOUrT83nIRVKKIVJBuFQ0EAyY2wOE  # Your actual key
   ```
3. **Save** the file
4. **Restart** your development server: `npm run dev`

## 📊 Free Tier Limits

- **Rate Limit**: 15 requests per minute
- **Daily Limit**: 1,500 requests per day
- **Token Limit**: 1 million tokens per day
- **Models Available**: Gemini 1.5 Flash (fast & smart)

## ✅ Testing Your Setup

1. **Visit**: `http://localhost:3000/assistant`
2. **Ask**: "What are GST compliance requirements in India?"
3. **Should get**: Detailed, accurate legal information
4. **Try Contract Generator**: Should work without any quota errors

## 🔄 Alternative Free APIs (If Needed)

### Groq (Ultra Fast)

- **URL**: [https://console.groq.com](https://console.groq.com)
- **Models**: Llama 3, Mixtral
- **Speed**: 10x faster than OpenAI
- **Free Limit**: 14,400 tokens/minute

### Together AI

- **URL**: [https://api.together.xyz](https://api.together.xyz)
- **Models**: Llama 3, Code Llama
- **Free Credits**: $25/month

## 💡 Pro Tips

1. **Gemini 1.5 Flash** is perfect for your use case - fast and accurate
2. **No rate limiting issues** like OpenAI
3. **Built by Google** - very reliable infrastructure
4. **Great for legal content** - understands context well

## 🆘 Troubleshooting

**If API calls fail:**

1. Check your API key is correct
2. Ensure you have internet connection
3. Verify your Google account has API access
4. Check the browser console for error messages

**Error: "API key not valid"**

- Double-check you copied the entire key
- Make sure there are no extra spaces
- Restart your development server

Your LawlyAI app will now use **completely free** AI with excellent quality! 🎉





