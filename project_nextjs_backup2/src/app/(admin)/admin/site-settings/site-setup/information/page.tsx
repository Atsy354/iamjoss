'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function SiteSetupInformationPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    about: '',
    contactName: '',
    contactEmail: '',
    privacyStatement: ''
  })

  // Load data on mount
  useEffect(() => {
    loadInformation()
  }, [])

  async function loadInformation() {
    try {
      setLoading(true)

      // Fetch settings (includes information)
      const response = await fetch('/api/admin/site-settings')
      const data = await response.json()

      if (data.ok && data.information) {
        setFormData({
          about: data.information.about || '',
          contactName: data.information.support_name || '',
          contactEmail: data.information.support_email || '',
          privacyStatement: data.information.privacy_statement || ''
        })
      }
    } catch (err) {
      console.error('Error loading information:', err)
      setError('Failed to load information')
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

      const response = await fetch('/api/admin/site-settings/information', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          about: formData.about,
          supportName: formData.contactName, // API expects supportName
          supportEmail: formData.contactEmail, // API expects supportEmail
          privacyStatement: formData.privacyStatement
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
      console.error('Error saving information:', err)
      setError('Failed to save information')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div style={{ padding: '2rem' }}>Loading information...</div>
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
          Information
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
            Information saved successfully!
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

        {/* About */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          <label
            htmlFor="about"
            style={{
              fontSize: "0.875rem",
              fontWeight: "500",
              color: '#002C40'
            }}
          >
            About
          </label>
          <textarea
            id="about"
            name="about"
            rows={6}
            value={formData.about}
            onChange={(e) => setFormData({ ...formData, about: e.target.value })}
            placeholder="Enter information about this installation"
            style={{
              maxWidth: '42rem',
              fontSize: "0.875rem",
              padding: "0.5rem 0.75rem",
              border: '1px solid #dee2e6',
              borderRadius: '4px',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
          />
          <p style={{
            fontSize: "0.875rem",
            color: '#666',
            margin: 0
          }}>
            A brief description of this installation that will appear on the homepage.
          </p>
        </div>

        {/* Contact Information */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <h3 style={{
            fontSize: "0.875rem",
            fontWeight: "600",
            color: '#002C40',
            margin: 0
          }}>
            Contact Information
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1rem'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <label
                htmlFor="contactName"
                style={{
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: '#002C40'
                }}
              >
                Contact name <span style={{ color: '#d32f2f' }}>*</span>
              </label>
              <input
                id="contactName"
                name="contactName"
                type="text"
                value={formData.contactName}
                onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                required
                style={{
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
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <label
                htmlFor="contactEmail"
                style={{
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: '#002C40'
                }}
              >
                Contact email <span style={{ color: '#d32f2f' }}>*</span>
              </label>
              <input
                id="contactEmail"
                name="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                required
                style={{
                  fontSize: "0.875rem",
                  padding: "0.5rem 0.75rem",
                  border: '1px solid #dee2e6',
                  borderRadius: '4px',
                  fontFamily: 'inherit'
                }}
              />
            </div>
          </div>
        </div>

        {/* Privacy Statement */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          <label
            htmlFor="privacyStatement"
            style={{
              fontSize: "0.875rem",
              fontWeight: "500",
              color: '#002C40'
            }}
          >
            Privacy statement
          </label>
          <textarea
            id="privacyStatement"
            name="privacyStatement"
            rows={8}
            value={formData.privacyStatement}
            onChange={(e) => setFormData({ ...formData, privacyStatement: e.target.value })}
            placeholder="Enter privacy statement"
            style={{
              maxWidth: '42rem',
              fontSize: "0.875rem",
              padding: "0.5rem 0.75rem",
              border: '1px solid #dee2e6',
              borderRadius: '4px',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
          />
          <p style={{
            fontSize: "0.875rem",
            color: '#666',
            margin: 0
          }}>
            A statement describing the privacy policy for this installation.
          </p>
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
