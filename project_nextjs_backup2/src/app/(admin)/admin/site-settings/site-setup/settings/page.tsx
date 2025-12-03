'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function SiteSetupSettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [journals, setJournals] = useState<any[]>([])

  const [formData, setFormData] = useState({
    siteTitle: '',
    redirectJournal: '',
    minPasswordLength: 6
  })

  // Load data on mount
  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    try {
      setLoading(true)

      // Fetch settings
      const response = await fetch('/api/admin/site-settings')
      const data = await response.json()

      if (data.ok) {
        setFormData({
          siteTitle: data.settings?.site_name || '',
          redirectJournal: '', // We don't have redirect_journal in DB yet based on schema check
          minPasswordLength: data.settings?.min_password_length || 6
        })
      }

      // Fetch journals for redirect dropdown (we'll implement this properly later)
      // For now we'll just use empty array or fetch if we had an endpoint
      // const journalsRes = await fetch('/api/admin/journals')
      // const journalsData = await journalsRes.json()
      // setJournals(journalsData.journals || [])

    } catch (err) {
      console.error('Error loading settings:', err)
      setError('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    try {
      setSaving(true)
      setError(null)
      setSuccess(false)

      const response = await fetch('/api/admin/site-settings/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName: formData.siteTitle, // API expects siteName
          minPasswordLength: formData.minPasswordLength
        })
      })

      const data = await response.json()

      if (data.ok) {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
        router.refresh()
      } else {
        setError(data.error || 'Failed to save')
      }
    } catch (err) {
      console.error('Error saving settings:', err)
      setError('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div style={{ padding: '2rem' }}>Loading settings...</div>
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <header style={{
        padding: "1rem 1.5rem",
        backgroundColor: "#f9fafb",
        borderBottom: '1px solid #e5e5e5',
        marginBottom: '1.5rem'
      }}>
        <h2 style={{
          fontSize: "1rem",
          fontWeight: "600",
          color: '#002C40',
          margin: 0
        }}>
          Settings
        </h2>
      </header>

      <form onSubmit={handleSubmit} style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        padding: '0 1.5rem 2rem 1.5rem'
      }}>
        {success && (
          <div style={{
            padding: '0.75rem 1rem',
            backgroundColor: '#d4edda',
            color: '#155724',
            borderRadius: '4px',
            border: '1px solid #c3e6cb'
          }}>
            Settings saved successfully!
          </div>
        )}

        {error && (
          <div style={{
            padding: '0.75rem 1rem',
            backgroundColor: '#f8d7da',
            color: '#721c24',
            borderRadius: '4px',
            border: '1px solid #f5c6cb'
          }}>
            {error}
          </div>
        )}

        {/* Site Title */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          <label
            htmlFor="title"
            style={{
              fontSize: "0.875rem",
              fontWeight: "500",
              color: '#002C40'
            }}
          >
            Site title <span style={{ color: '#d32f2f' }}>*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.siteTitle}
            onChange={(e) => setFormData({ ...formData, siteTitle: e.target.value })}
            required
            style={{
              maxWidth: '36rem',
              fontSize: "0.875rem",
              padding: "0.5rem 0.75rem",
              border: '1px solid #dee2e6',
              borderRadius: '4px',
              fontFamily: 'inherit'
            }}
          />
          <p style={{
            fontSize: "0.875rem",
            color: '#666',
            margin: 0
          }}>
            The title of this installation as it should appear in web browser titles.
          </p>
        </div>

        {/* Redirect Option - Hidden for now as we don't have journal list API yet */}
        {journals.length > 0 && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <label
              htmlFor="redirect"
              style={{
                fontSize: "0.875rem",
                fontWeight: "500",
                color: '#002C40'
              }}
            >
              Redirect
            </label>
            <select
              id="redirect"
              name="redirect"
              value={formData.redirectJournal}
              onChange={(e) => setFormData({ ...formData, redirectJournal: e.target.value })}
              style={{
                maxWidth: '20rem',
                fontSize: "0.875rem",
                padding: "0.5rem 0.75rem",
                border: '1px solid #dee2e6',
                borderRadius: '4px',
                fontFamily: 'inherit',
                backgroundColor: '#fff'
              }}
            >
              <option value="">No redirect</option>
              {journals.map((journal) => (
                <option key={journal.id} value={journal.id}>
                  {journal.name}
                </option>
              ))}
            </select>
            <p style={{
              fontSize: "0.875rem",
              color: '#666',
              margin: 0
            }}>
              Automatically redirect visitors to the selected journal when they visit the site homepage.
            </p>
          </div>
        )}

        {/* Minimum Password Length */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          <label
            htmlFor="minPasswordLength"
            style={{
              fontSize: "0.875rem",
              fontWeight: "500",
              color: '#002C40'
            }}
          >
            Minimum password length <span style={{ color: '#d32f2f' }}>*</span>
          </label>
          <input
            id="minPasswordLength"
            name="minPasswordLength"
            type="number"
            min={6}
            max={64}
            value={formData.minPasswordLength}
            onChange={(e) => setFormData({ ...formData, minPasswordLength: parseInt(e.target.value) || 6 })}
            required
            style={{
              maxWidth: '12rem',
              fontSize: "0.875rem",
              padding: "0.5rem 0.75rem",
              border: '1px solid #dee2e6',
              borderRadius: '4px',
              fontFamily: 'inherit'
            }}
          />
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'flex-end'
        }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              fontSize: '0.875rem',
              fontWeight: 600,
              padding: '0.5rem 1rem',
              backgroundColor: saving ? '#6c757d' : '#006798',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.7 : 1
            }}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
