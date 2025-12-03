import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { supportName, supportEmail, supportPhone } = body

        // Validation
        if (!supportName || supportName.trim() === '') {
            return NextResponse.json(
                { ok: false, error: 'Support name is required' },
                { status: 400 }
            )
        }

        if (!supportEmail || !supportEmail.includes('@')) {
            return NextResponse.json(
                { ok: false, error: 'Valid support email is required' },
                { status: 400 }
            )
        }

        // Get existing information to update
        const { data: existing, error: fetchError } = await supabaseAdmin
            .from('site_information')
            .select('id')
            .single()

        if (fetchError) {
            console.error('Error fetching existing information:', fetchError)
            throw fetchError
        }

        // Update site information
        const { error: updateError } = await supabaseAdmin
            .from('site_information')
            .update({
                support_name: supportName,
                support_email: supportEmail,
                support_phone: supportPhone || null,
                updated_at: new Date().toISOString()
            })
            .eq('id', existing.id)

        if (updateError) {
            console.error('Error updating site_information:', updateError)
            throw updateError
        }

        return NextResponse.json({ ok: true, message: 'Information saved successfully' })
    } catch (error: any) {
        console.error('Error in POST /api/admin/site-settings/information:', error)
        return NextResponse.json(
            { ok: false, error: error.message || 'Failed to save information' },
            { status: 500 }
        )
    }
}
