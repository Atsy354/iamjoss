
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkRpc() {
    console.log('Checking admin_create_journal RPC...');

    // Try to call it with invalid params to see if it exists (error will be different than "function not found")
    const { error } = await supabase.rpc('admin_create_journal', {
        p_path: 'test-rpc-check',
        p_enabled: false,
        p_settings: []
    });

    if (error) {
        console.log('RPC Error:', error.message);
        if (error.message.includes('function admin_create_journal') && error.message.includes('does not exist')) {
            console.log('RESULT: RPC does not exist');
        } else {
            console.log('RESULT: RPC exists (but might have failed execution)');
        }
    } else {
        console.log('RESULT: RPC exists and executed successfully');
        // Clean up if it actually created something
    }
}

checkRpc();
