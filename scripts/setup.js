#!/usr/bin/env node

/**
 * LawlyAI Setup Script
 * This script helps verify your environment setup
 */

const fs = require('fs');
const path = require('path');

const REQUIRED_ENV_VARS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'OPENAI_API_KEY',
];

const OPTIONAL_ENV_VARS = [
  'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
  'STRIPE_SECRET_KEY',
  'SENDGRID_API_KEY',
  'TWILIO_ACCOUNT_SID',
  'TWILIO_AUTH_TOKEN',
  'NEXT_PUBLIC_SENTRY_DSN',
];

function checkEnvironmentFile() {
  console.log('🔍 Checking environment setup...\n');
  
  const envPath = path.join(process.cwd(), '.env.local');
  
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env.local file not found!');
    console.log('📋 Please create .env.local file using the template in docs/SETUP_GUIDE.md\n');
    return false;
  }
  
  console.log('✅ .env.local file exists\n');
  
  // Read environment variables
  require('dotenv').config({ path: envPath });
  
  // Check required variables
  console.log('🔑 Checking required environment variables:');
  let missingRequired = [];
  
  REQUIRED_ENV_VARS.forEach(varName => {
    if (process.env[varName]) {
      console.log(`  ✅ ${varName}: Set`);
    } else {
      console.log(`  ❌ ${varName}: Missing`);
      missingRequired.push(varName);
    }
  });
  
  // Check optional variables
  console.log('\n🔧 Checking optional environment variables:');
  let missingOptional = [];
  
  OPTIONAL_ENV_VARS.forEach(varName => {
    if (process.env[varName]) {
      console.log(`  ✅ ${varName}: Set`);
    } else {
      console.log(`  ⚠️  ${varName}: Not set (optional)`);
      missingOptional.push(varName);
    }
  });
  
  console.log('\n📊 Setup Summary:');
  console.log(`  Required variables: ${REQUIRED_ENV_VARS.length - missingRequired.length}/${REQUIRED_ENV_VARS.length} set`);
  console.log(`  Optional variables: ${OPTIONAL_ENV_VARS.length - missingOptional.length}/${OPTIONAL_ENV_VARS.length} set`);
  
  if (missingRequired.length > 0) {
    console.log('\n❌ Missing required environment variables:');
    missingRequired.forEach(varName => {
      console.log(`  - ${varName}`);
    });
    console.log('\n📖 Please check docs/SETUP_GUIDE.md for setup instructions\n');
    return false;
  }
  
  console.log('\n✅ Environment setup looks good!\n');
  return true;
}

function checkDependencies() {
  console.log('📦 Checking dependencies...');
  
  const packageJsonPath = path.join(process.cwd(), 'package.json');
  
  if (!fs.existsSync(packageJsonPath)) {
    console.log('❌ package.json not found!');
    return false;
  }
  
  const nodeModulesPath = path.join(process.cwd(), 'node_modules');
  
  if (!fs.existsSync(nodeModulesPath)) {
    console.log('❌ node_modules not found! Run: npm install');
    return false;
  }
  
  console.log('✅ Dependencies installed\n');
  return true;
}

function printNextSteps() {
  console.log('🎯 Next Steps:');
  console.log('  1. Start the development server: npm run dev');
  console.log('  2. Open http://localhost:3000 in your browser');
  console.log('  3. Create your first user account');
  console.log('  4. Test the AI features\n');
  
  console.log('📚 Need help?');
  console.log('  - Read docs/SETUP_GUIDE.md for detailed instructions');
  console.log('  - Check the troubleshooting section if you encounter issues\n');
}

function main() {
  console.log('🚀 LawlyAI Setup Verification\n');
  console.log('=' * 50 + '\n');
  
  const depsOk = checkDependencies();
  const envOk = checkEnvironmentFile();
  
  if (depsOk && envOk) {
    console.log('🎉 Setup verification complete! Your environment is ready.\n');
    printNextSteps();
  } else {
    console.log('⚠️  Setup incomplete. Please address the issues above.\n');
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  checkEnvironmentFile,
  checkDependencies
};





