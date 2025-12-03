import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function GET(request: NextRequest) {
    try {
        // Get site settings (for logo)
        const { data: settings, error: settingsError } = await supabaseAdmin
            .from('site_settings')
            .select('logo_url')
            .single()

        if (settingsError && settingsError.code !== 'PGRST116') {
            console.error('Error fetching site_settings:', settingsError)
        }

        // Get site appearance (for theme, footer)
        const { data: appearance, error: appearanceError } = await supabaseAdmin
            .from('site_appearance')
            .select('*')
            .single()

        if (appearanceError && appearanceError.code !== 'PGRST116') {
            console.error('Error fetching site_appearance:', appearanceError)
        }

        // Combine data
        const result = {
            pageHeaderTitleImage: settings?.logo_url || '',
            pageFooter: appearance?.footer_html || '',
            theme: appearance?.theme || 'default',
            // Default values for missing columns
            sidebar: [],
            styleSheet: ''
        }

        return NextResponse.json({
            ok: true,
            setup: result
        })
    } catch (error: any) {
        console.error('Error in GET /api/admin/site-settings/appearance:', error)
        return NextResponse.json(
            { ok: false, error: error.message || 'Failed to fetch appearance settings' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { pageHeaderTitleImage, pageFooter, theme } = body

        // Update site_settings (logo)
        const { error: settingsError } = await supabaseAdmin
            .from('site_settings')
            .update({
                logo_url: pageHeaderTitleImage || null,
                updated_at: new Date().toISOString()
            })
            .eq('id', 'site')

        if (settingsError) {
            console.error('Error updating site_settings:', settingsError)
            throw settingsError
        }

        // Update site_appearance (theme, footer)
        // We need to upsert because the row might not exist
        const { error: appearanceError } = await supabaseAdmin
            .from('site_appearance')
            .upsert({
                id: 'site',
                theme: theme || 'default',
                footer_html: pageFooter || null,
                updated_at: new Date().toISOString()
            }, { onConflict: 'id' })

        if (appearanceError) {
            console.error('Error updating site_appearance:', appearanceError)
            throw appearanceError
        }

        return NextResponse.json({ ok: true, message: 'Appearance settings saved successfully' })
    } catch (error: any) {
        console.error('Error in POST /api/admin/site-settings/appearance:', error)
        return NextResponse.json(
            { ok: false, error: error.message || 'Failed to save appearance settings' },
            { status: 500 }
        )
    }
}
