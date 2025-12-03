import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function GET(request: NextRequest) {
    try {
        // Get site settings
        const { data: settings, error: settingsError } = await supabaseAdmin
            .from('site_settings')
            .select('*')
            .single()

        if (settingsError) {
            console.error('Error fetching site_settings:', settingsError)
            throw settingsError
        }

        // Get site information
        const { data: information, error: infoError } = await supabaseAdmin
            .from('site_information')
            .select('*')
            .single()

        if (infoError) {
            console.error('Error fetching site_information:', infoError)
            throw infoError
        }

        return NextResponse.json({
            ok: true,
            settings: settings,
            information: information
        })
    } catch (error: any) {
        console.error('Error in GET /api/admin/site-settings:', error)
        return NextResponse.json(
            { ok: false, error: error.message || 'Failed to fetch settings' },
            { status: 500 }
        )
    }
}
