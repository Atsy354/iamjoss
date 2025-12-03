import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { siteName, minPasswordLength } = body

        // Validation
        if (!siteName || siteName.trim() === '') {
            return NextResponse.json(
                { ok: false, error: 'Site name is required' },
                { status: 400 }
            )
        }

        if (!minPasswordLength || minPasswordLength < 6 || minPasswordLength > 64) {
            return NextResponse.json(
                { ok: false, error: 'Min password length must be between 6 and 64' },
                { status: 400 }
            )
        }

        // Get existing settings to update
        const { data: existing, error: fetchError } = await supabaseAdmin
            .from('site_settings')
            .select('id')
            .single()

        if (fetchError) {
            console.error('Error fetching existing settings:', fetchError)
            throw fetchError
        }

        // Update site settings
        const { error: updateError } = await supabaseAdmin
            .from('site_settings')
            .update({
                site_name: siteName,
                min_password_length: minPasswordLength,
                updated_at: new Date().toISOString()
            })
            .eq('id', existing.id)

        if (updateError) {
            console.error('Error updating site_settings:', updateError)
            throw updateError
        }

        return NextResponse.json({ ok: true, message: 'Settings saved successfully' })
    } catch (error: any) {
        console.error('Error in POST /api/admin/site-settings/settings:', error)
        return NextResponse.json(
            { ok: false, error: error.message || 'Failed to save settings' },
            { status: 500 }
        )
    }
}
