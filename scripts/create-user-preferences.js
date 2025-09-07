const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables');
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createUserPreferencesTable() {
  try {
    console.log('🚀 Creating user_preferences table...');
    
    // Read the SQL file
    const sqlFile = path.join(__dirname, 'add-user-preferences-table.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // Execute the SQL
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      // Try alternative method using direct SQL execution
      console.log('⚠️  First method failed, trying direct SQL execution...');
      
      // Split SQL into individual statements and execute them
      const statements = sql
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
      
      for (const statement of statements) {
        if (statement.trim()) {
          const { error: execError } = await supabase.rpc('exec_sql', { 
            sql_query: statement + ';' 
          });
          
          if (execError) {
            console.log(`⚠️  Statement failed, continuing: ${statement.substring(0, 50)}...`);
            console.log(`   Error: ${execError.message}`);
          }
        }
      }
    }
    
    // Verify table was created
    const { data: tableCheck, error: checkError } = await supabase
      .from('user_preferences')
      .select('count(*)')
      .limit(1);
    
    if (checkError) {
      console.log('⚠️  Table creation may have failed. Trying manual creation...');
      
      // Manual table creation as fallback
      const { error: createError } = await supabase.rpc('exec_sql', {
        sql_query: `
          CREATE TABLE IF NOT EXISTS public.user_preferences (
              id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
              user_id UUID NOT NULL,
              preference_type TEXT NOT NULL,
              preference_data JSONB NOT NULL DEFAULT '{}',
              created_at TIMESTAMPTZ DEFAULT NOW(),
              updated_at TIMESTAMPTZ DEFAULT NOW(),
              UNIQUE(user_id, preference_type)
          );
          
          ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
          
          DROP POLICY IF EXISTS "Users can view their own preferences" ON public.user_preferences;
          CREATE POLICY "Users can view their own preferences" ON public.user_preferences
              FOR SELECT USING (auth.uid() = user_id);
          
          DROP POLICY IF EXISTS "Users can create their own preferences" ON public.user_preferences;
          CREATE POLICY "Users can create their own preferences" ON public.user_preferences
              FOR INSERT WITH CHECK (auth.uid() = user_id);
          
          DROP POLICY IF EXISTS "Users can update their own preferences" ON public.user_preferences;
          CREATE POLICY "Users can update their own preferences" ON public.user_preferences
              FOR UPDATE USING (auth.uid() = user_id);
          
          DROP POLICY IF EXISTS "Users can delete their own preferences" ON public.user_preferences;
          CREATE POLICY "Users can delete their own preferences" ON public.user_preferences
              FOR DELETE USING (auth.uid() = user_id);
        `
      });
      
      if (createError) {
        console.error('❌ Failed to create table:', createError);
        process.exit(1);
      }
    }
    
    console.log('✅ User preferences table created successfully!');
    console.log('🎉 Template caching is now available!');
    
  } catch (error) {
    console.error('❌ Error creating table:', error);
    process.exit(1);
  }
}

createUserPreferencesTable();
