require('dotenv').config({ path: '.env.local' });
const { Client } = require('pg');

const sql = `
-- Function to update journal atomically
CREATE OR REPLACE FUNCTION admin_update_journal(
    p_journal_id UUID,
    p_name TEXT,
    p_description TEXT,
    p_path TEXT,
    p_enabled BOOLEAN,
    p_settings JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    updated_journal JSONB;
    setting RECORD;
BEGIN
    -- 1. Update Journal Identity
    UPDATE journals
    SET 
        name = p_name,
        description = p_description,
        path = p_path,
        enabled = p_enabled,
        updated_at = NOW()
    WHERE id = p_journal_id;

    -- 2. Update Settings
    FOR setting IN SELECT * FROM jsonb_to_recordset(p_settings) AS x(setting_name TEXT, setting_value TEXT)
    LOOP
        INSERT INTO journal_settings (journal_id, setting_name, setting_value, locale)
        VALUES (p_journal_id, setting.setting_name, setting.setting_value, '')
        ON CONFLICT (journal_id, setting_name, locale) 
        DO UPDATE SET setting_value = EXCLUDED.setting_value;
    END LOOP;

    -- 3. Return Updated Data
    SELECT jsonb_build_object(
        'id', j.id,
        'name', j.name,
        'description', j.description,
        'path', j.path,
        'enabled', j.enabled,
        'settings', (
            SELECT jsonb_object_agg(setting_name, setting_value)
            FROM journal_settings
            WHERE journal_id = p_journal_id
        )
    ) INTO updated_journal
    FROM journals j
    WHERE j.id = p_journal_id;

        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('Connected to database');
        await client.query(sql);
        console.log('RPC function admin_update_journal created successfully');
    } catch (err) {
        console.error('Error executing SQL:', err);
    } finally {
        await client.end();
    }
}

run();
