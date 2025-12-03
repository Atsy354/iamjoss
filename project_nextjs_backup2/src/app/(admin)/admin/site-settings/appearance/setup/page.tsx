'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const SIDEBAR_OPTIONS = [
  { value: "administration", label: "Administration Block" },
  { value: "user", label: "User Block" },
  { value: "language", label: "Language Toggle Block" },
  { value: "navigation", label: "Navigation Block" },
  { value: "announcements", label: "Announcements Block" },
]

const THEME_OPTIONS = [
  { value: "default", label: "Default Theme" },
  { value: "dark", label: "Dark Theme" },
  { value: "classic", label: "Classic OJS" },
]

export default function AppearanceSetupPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    theme: 'default',
    pageHeaderTitleImage: '',
    pageFooter: '',
    sidebar: [] as string[],
    styleSheet: ''
  })

  // Load data on mount
  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/site-settings/appearance')
      const data = await response.json()

      if (data.ok && data.setup) {
        setFormData({
          theme: data.setup.theme || 'default',
          pageHeaderTitleImage: data.setup.pageHeaderTitleImage || '',
          pageFooter: data.setup.pageFooter || '',
          sidebar: data.setup.sidebar || [],
          styleSheet: data.setup.styleSheet || ''
        })
      }
    } catch (err) {
      console.error('Error loading appearance settings:', err)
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

      const response = await fetch('/api/admin/site-settings/appearance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: formData.theme,
          pageHeaderTitleImage: formData.pageHeaderTitleImage,
          pageFooter: formData.pageFooter,
          // Sidebar and stylesheet are not yet supported by API/DB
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

  const handleSidebarChange = (value: string) => {
    setFormData(prev => {
      const newSidebar = prev.sidebar.includes(value)
        ? prev.sidebar.filter(item => item !== value)
        : [...prev.sidebar, value]
      return { ...prev, sidebar: newSidebar }
    })
  }

  if (loading) {
    return <div className="p-6">Loading settings...</div>
  }

  return (
    <div className="font-sans">
      <header className="px-6 py-4 bg-gray-50 border-b mb-6">
        <h2 className="text-base font-semibold text-[#002C40] m-0">
          Setup
        </h2>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl px-6 pb-6">
        {success && (
          <div className="p-3 bg-green-100 text-green-800 rounded border border-green-200">
            Settings saved successfully!
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-100 text-red-800 rounded border border-red-200">
            {error}
          </div>
        )}

        {/* Theme Selection */}
        <div className="space-y-3">
          <Label htmlFor="theme" className="text-[#002C40]">Theme</Label>
          <select
            id="theme"
            name="theme"
            value={formData.theme}
            onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
            className="w-full max-w-md px-3 py-2 border rounded-md text-sm"
          >
            {THEME_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <p className="text-xs text-gray-500">
            Select the visual theme for the site.
          </p>
        </div>

        {/* Logo Upload */}
        <div className="space-y-3">
          <Label htmlFor="pageHeaderTitleImage" className="text-[#002C40]">Logo</Label>
          <Input
            id="pageHeaderTitleImage"
            name="pageHeaderTitleImage"
            type="text"
            value={formData.pageHeaderTitleImage}
            onChange={(e) => setFormData({ ...formData, pageHeaderTitleImage: e.target.value })}
            placeholder="Enter logo URL or path (file upload will be implemented)"
            className="max-w-md"
          />
          <p className="text-xs text-gray-500">
            URL or path to the logo image to display in the page header. In OJS 3.3 this is a multilingual FieldUploadImage.
          </p>
          {formData.pageHeaderTitleImage && (
            <div className="mt-2 p-2 border rounded bg-gray-50 inline-block">
              <img
                src={formData.pageHeaderTitleImage}
                alt="Logo preview"
                className="h-20 object-contain"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
            </div>
          )}
        </div>

        {/* Page Footer */}
        <div className="space-y-3">
          <Label htmlFor="pageFooter" className="text-[#002C40]">Page footer</Label>
          <Textarea
            id="pageFooter"
            name="pageFooter"
            value={formData.pageFooter}
            onChange={(e) => setFormData({ ...formData, pageFooter: e.target.value })}
            rows={6}
            placeholder="Enter footer content (HTML allowed)"
            className="max-w-2xl"
          />
          <p className="text-xs text-gray-500">
            Content to display in the page footer. HTML is allowed. In OJS 3.3 this is a multilingual FieldRichTextarea.
          </p>
        </div>

        {/* Sidebar Blocks */}
        <div className="space-y-3">
          <Label className="text-[#002C40]">Sidebar</Label>
          <p className="text-xs text-gray-500 mb-2">
            Select which blocks to display in the sidebar. In OJS 3.3 this is orderable (drag & drop).
            <span className="block text-amber-600 mt-1">(Note: Sidebar settings are not yet saved to database)</span>
          </p>
          <div className="border rounded-md p-4 max-w-md space-y-2 bg-white">
            {SIDEBAR_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-3 cursor-pointer p-2 hover:bg-gray-50 rounded"
              >
                <input
                  type="checkbox"
                  checked={formData.sidebar.includes(option.value)}
                  onChange={() => handleSidebarChange(option.value)}
                  className="h-4 w-4 rounded border-gray-300 text-[#006798] focus:ring-[#006798]"
                />
                <span className="text-sm text-[#002C40] font-medium">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Custom Stylesheet */}
        <div className="space-y-3">
          <Label htmlFor="styleSheet" className="text-[#002C40]">Custom stylesheet</Label>
          <Input
            id="styleSheet"
            name="styleSheet"
            type="text"
            value={formData.styleSheet}
            onChange={(e) => setFormData({ ...formData, styleSheet: e.target.value })}
            placeholder="Enter stylesheet URL or path (file upload will be implemented)"
            className="max-w-md"
          />
          <p className="text-xs text-gray-500">
            URL or path to a custom CSS file to override default styles. In OJS 3.3 this is a FieldUpload that accepts .css files only.
            <span className="block text-amber-600 mt-1">(Note: Stylesheet settings are not yet saved to database)</span>
          </p>
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button
            type="submit"
            className="bg-[#006798] hover:bg-[#005a87]"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
