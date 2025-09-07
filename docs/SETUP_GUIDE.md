# 🚀 LawlyAI Setup Guide

This guide will help you set up all the required services and environment variables for the AI Compliance & Legal Automation SaaS platform.

## 📋 Prerequisites

- Node.js 18+ installed
- Git installed
- A code editor (VS Code recommended)

## 🔧 Step-by-Step Setup

### 1. 📦 Install Dependencies

First, install all required npm packages:

```bash
npm install
```

### 2. 🗄️ Setup Supabase (Database & Authentication)

#### Create Supabase Account:

1. Go to [supabase.com](https://supabase.com)
2. Sign up for a free account
3. Create a new project
4. Choose a database password (save it securely)
5. Wait for the project to be ready (2-3 minutes)

#### Get Supabase Keys:

1. Go to Project Settings → API
2. Copy the following:
   - **Project URL** (NEXT_PUBLIC_SUPABASE_URL)
   - **Anon/Public Key** (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - **Service Role Key** (SUPABASE_SERVICE_ROLE_KEY)

#### Setup Database Schema:

1. Go to SQL Editor in your Supabase dashboard
2. Copy and paste the SQL from `docs/database-schema.sql`
3. Click "Run" to create all tables and policies

### 3. 🤖 Setup OpenAI API

#### Get OpenAI API Key:

1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign up or log in
3. Go to API Keys section
4. Create a new API key
5. Copy the key (OPENAI_API_KEY)
6. Add billing information (required for API usage)

### 4. 💳 Setup Stripe (Global Payments)

#### Create Stripe Account:

1. Go to [stripe.com](https://stripe.com)
2. Sign up for an account
3. Complete verification process

#### Get Stripe Keys:

1. Go to Developers → API Keys
2. Copy the following:
   - **Publishable Key** (NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
   - **Secret Key** (STRIPE_SECRET_KEY)

#### Setup Webhooks:

1. Go to Developers → Webhooks
2. Add endpoint: `your-domain.com/api/webhooks/stripe`
3. Select events: `checkout.session.completed`, `invoice.payment_succeeded`
4. Copy the webhook secret (STRIPE_WEBHOOK_SECRET)

### 5. 🇮🇳 Setup Razorpay (India Payments)

#### Create Razorpay Account:

1. Go to [razorpay.com](https://razorpay.com)
2. Sign up for an account
3. Complete KYC verification

#### Get Razorpay Keys:

1. Go to Settings → API Keys
2. Generate API keys
3. Copy the following:
   - **Key ID** (NEXT_PUBLIC_RAZORPAY_KEY_ID)
   - **Key Secret** (RAZORPAY_KEY_SECRET)

### 6. 📧 Setup SendGrid (Email Notifications)

#### Create SendGrid Account:

1. Go to [sendgrid.com](https://sendgrid.com)
2. Sign up for a free account (100 emails/day free)
3. Complete email verification

#### Get SendGrid API Key:

1. Go to Settings → API Keys
2. Create API key with "Full Access"
3. Copy the API key (SENDGRID_API_KEY)

#### Setup Sender Identity:

1. Go to Settings → Sender Authentication
2. Add a sender email address
3. Verify the email address

### 7. 📱 Setup Twilio (SMS/WhatsApp)

#### Create Twilio Account:

1. Go to [twilio.com](https://twilio.com)
2. Sign up for an account
3. Verify your phone number

#### Get Twilio Credentials:

1. Go to Console Dashboard
2. Copy the following:
   - **Account SID** (TWILIO_ACCOUNT_SID)
   - **Auth Token** (TWILIO_AUTH_TOKEN)

#### Get Phone Number:

1. Go to Phone Numbers → Manage → Buy a number
2. Choose a number (costs ~$1/month)
3. Copy the number (TWILIO_PHONE_NUMBER)

### 8. 🐛 Setup Sentry (Error Monitoring)

#### Create Sentry Account:

1. Go to [sentry.io](https://sentry.io)
2. Sign up for an account
3. Create a new project (choose Next.js)

#### Get Sentry Configuration:

1. Copy the DSN (NEXT_PUBLIC_SENTRY_DSN)
2. Note your organization slug (SENTRY_ORG)
3. Note your project name (SENTRY_PROJECT)

### 9. 🔐 Create Environment File

Create a `.env.local` file in your project root with the following:

```env
# ==============================================
# NEXT.JS CONFIGURATION
# ==============================================
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ==============================================
# SUPABASE CONFIGURATION
# ==============================================
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# ==============================================
# OPENAI CONFIGURATION
# ==============================================
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4

# ==============================================
# STRIPE CONFIGURATION
# ==============================================
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# ==============================================
# RAZORPAY CONFIGURATION
# ==============================================
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# ==============================================
# SENDGRID CONFIGURATION
# ==============================================
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com

# ==============================================
# TWILIO CONFIGURATION
# ==============================================
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# ==============================================
# SENTRY CONFIGURATION
# ==============================================
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn

# ==============================================
# SECURITY
# ==============================================
NEXTAUTH_SECRET=your_random_32_character_secret_here
NEXTAUTH_URL=http://localhost:3000
```

### 10. 🚀 Run the Application

```bash
npm run dev
```

Your application will be available at `http://localhost:3000`

## 🔧 Minimal Setup (Free Tier)

If you want to start with minimal setup using free tiers:

### Required (Free):

- ✅ **Supabase**: Free tier (50,000 requests/month)
- ✅ **OpenAI**: Pay-per-use (start with $5 credit)

### Optional (Can skip initially):

- ⚠️ **Stripe**: Can test with test keys
- ⚠️ **SendGrid**: Free tier (100 emails/day)
- ⚠️ **Twilio**: Can skip SMS features initially
- ⚠️ **Sentry**: Free tier available

### Quick Start .env.local (Minimal):

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# OpenAI (Required for AI features)
OPENAI_API_KEY=your_openai_api_key

# Security
NEXTAUTH_SECRET=your_32_character_random_string
NEXTAUTH_URL=http://localhost:3000
```

## 🐛 Troubleshooting

### Common Issues:

1. **Database Connection Error**:
   - Check Supabase URL and keys
   - Ensure database schema is created

2. **OpenAI API Error**:
   - Verify API key is correct
   - Check billing account has credits

3. **Build Errors**:
   - Run `npm install` again
   - Clear `.next` folder: `rm -rf .next`

### Getting Help:

- Check the console for specific error messages
- Verify all environment variables are set
- Test each service connection individually

## 🎉 Next Steps

Once everything is running:

1. Create your first user account
2. Test the contract generation
3. Try the AI assistant
4. Set up compliance calendar
5. Configure billing (when ready)

---

**🎯 You now have a production-ready AI SaaS platform!**

The app includes authentication, AI-powered features, compliance tracking, and payment processing - everything needed for a modern legal tech SaaS business.

