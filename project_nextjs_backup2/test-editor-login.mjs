/**
 * Test script untuk debugging Editor login
 * Run: node test-editor-login.mjs
 */

const BASE_URL = 'http://localhost:3000';

async function testLogin() {
    console.log('\n=== TEST 1: Login API ===');

    try {
        const response = await fetch(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: 'editor@ojs.test',
                password: 'password123'
            })
        });

        const data = await response.json();

        console.log('Status:', response.status);
        console.log('Response:', JSON.stringify(data, null, 2));

        if (response.ok && data.user) {
            console.log('✓ Login successful!');
            console.log('User ID:', data.user.id);
            console.log('Username:', data.user.username);
            console.log('Email:', data.user.email);
            console.log('Roles:', JSON.stringify(data.user.roles, null, 2));

            // Check role_path
            const rolePaths = data.user.roles.map(r => r.role_path);
            console.log('\nRole paths found:', rolePaths);

            if (rolePaths.includes('editor')) {
                console.log('✓ Editor role_path found!');
                console.log('✓ Should redirect to: /editor');
            } else {
                console.log('✗ Editor role_path NOT found!');
                console.log('✗ Problem: role_path might be missing or incorrect in database');
            }

            return data.user;
        } else {
            console.log('✗ Login failed!');
            console.log('Error:', data.error || 'Unknown error');
            return null;
        }
    } catch (error) {
        console.log('✗ Login request failed!');
        console.log('Error:', error.message);
        return null;
    }
}

function calculateRedirectPath(user) {
    console.log('\n=== TEST 2: Calculate Redirect Path ===');

    if (!user || !user.roles || user.roles.length === 0) {
        console.log('No user or roles');
        return '/';
    }

    const rolePaths = user.roles.map(r => r.role_path?.toLowerCase() || '');
    console.log('Role paths (lowercase):', rolePaths);

    // Priority check
    const checks = [
        { roles: ['admin'], path: '/admin' },
        { roles: ['manager'], path: '/manager' },
        { roles: ['editor', 'section_editor'], path: '/editor' },
        { roles: ['assistant'], path: '/assistant' },
        { roles: ['copyeditor'], path: '/copyeditor' },
        { roles: ['proofreader'], path: '/proofreader' },
        { roles: ['layout-editor'], path: '/layout-editor' },
        { roles: ['author'], path: '/author' },
        { roles: ['reviewer'], path: '/reviewer' },
        { roles: ['subscription-manager'], path: '/subscription-manager' },
        { roles: ['reader'], path: '/reader' },
    ];

    for (const check of checks) {
        const found = check.roles.some(role => rolePaths.includes(role));
        console.log(`  Checking ${check.roles.join('/')}: ${found ? '✓ FOUND' : '✗ not found'} -> ${check.path}`);
        if (found) {
            console.log(`\n✓ Redirect path: ${check.path}`);
            return check.path;
        }
    }

    console.log('\n✗ No matching role found, redirect to: /');
    return '/';
}

async function main() {
    console.log('======================================');
    console.log('  Editor Login Debug Test');
    console.log('======================================');

    const user = await testLogin();

    if (user) {
        const redirectPath = calculateRedirectPath(user);

        console.log('\n=== SUMMARY ===');
        console.log('Login:', '✓ SUCCESS');
        console.log('User:', user.username);
        console.log('Email:', user.email);
        console.log('Roles:', user.roles.map(r => `${r.role_name} (${r.role_path})`).join(', '));
        console.log('Redirect Path:', redirectPath);

        if (redirectPath === '/editor') {
            console.log('\n✓✓✓ TEST PASSED ✓✓✓');
            console.log('Editor should be redirected to /editor dashboard');
        } else {
            console.log('\n✗✗✗ TEST FAILED ✗✗✗');
            console.log(`Expected /editor but got ${redirectPath}`);
            console.log('\nPossible issues:');
            console.log('1. Database role_path is not "editor"');
            console.log('2. SQL script not run yet');
            console.log('3. Role mapping is incorrect');
            console.log('\nFix: Run update_all_role_paths.sql in Supabase');
        }
    } else {
        console.log('\n✗✗✗ TEST FAILED ✗✗✗');
        console.log('Login failed');
        console.log('\nPossible issues:');
        console.log('1. User not in database');
        console.log('2. Wrong password');
        console.log('3. Database not seeded');
        console.log('\nFix: Run supabase-seed.sql in Supabase');
    }

    console.log('\n======================================\n');
}

main().catch(console.error);
