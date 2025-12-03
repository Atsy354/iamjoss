
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkTable() {
    console.log('Checking site_appearance table...')

    // Try to insert a dummy row to see what columns are accepted, or just select *
    const { data, error } = await supabase
        .from('site_appearance')
        .select('*')
        .limit(1)

    if (error) {
        console.error('Error selecting:', error)
    } else {
        console.log('Data:', data)
        if (data && data.length > 0) {
            console.log('Columns:', Object.keys(data[0]))
        } else {
            console.log('Table exists but is empty.')
            // If empty, we can't easily see columns without inspection, but we can try to infer from error on insert
        }
    }
}

checkTable()
