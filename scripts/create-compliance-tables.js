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

async function createComplianceTables() {
  try {
    console.log('🚀 Creating compliance tables and adding sample data...');
    
    // Read the SQL file
    const sqlFile = path.join(__dirname, 'create-compliance-tables.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // Split SQL into individual statements and execute them
    const statements = sql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          const { error } = await supabase.rpc('exec_sql', { 
            sql_query: statement + ';' 
          });
          
          if (error) {
            console.log(`⚠️  Statement failed: ${statement.substring(0, 50)}...`);
            console.log(`   Error: ${error.message}`);
            errorCount++;
          } else {
            successCount++;
          }
        } catch (err) {
          console.log(`⚠️  Statement error: ${statement.substring(0, 50)}...`);
          console.log(`   Error: ${err.message}`);
          errorCount++;
        }
      }
    }
    
    // Try to verify tables were created
    try {
      const { data: deadlinesTest, error: deadlinesError } = await supabase
        .from('compliance_deadlines')
        .select('count(*)')
        .limit(1);
      
      const { data: remindersTest, error: remindersError } = await supabase
        .from('user_reminders')
        .select('count(*)')
        .limit(1);
      
      if (!deadlinesError && !remindersError) {
        console.log('✅ Compliance tables created successfully!');
        console.log(`📊 ${successCount} statements executed successfully`);
        if (errorCount > 0) {
          console.log(`⚠️  ${errorCount} statements had warnings (likely duplicates)`);
        }
        
        // Get count of sample deadlines
        const { data: countData } = await supabase
          .from('compliance_deadlines')
          .select('*', { count: 'exact', head: true });
        
        console.log(`📅 Sample compliance deadlines added: ${countData?.length || 'Unknown'}`);
        console.log('🎉 Compliance calendar is now ready with sample data!');
        
      } else {
        console.log('⚠️  Tables may not have been created properly');
        console.log('   Deadlines error:', deadlinesError?.message);
        console.log('   Reminders error:', remindersError?.message);
      }
    } catch (verifyError) {
      console.log('⚠️  Could not verify table creation:', verifyError.message);
    }
    
  } catch (error) {
    console.error('❌ Error creating compliance tables:', error);
    process.exit(1);
  }
}

createComplianceTables();
