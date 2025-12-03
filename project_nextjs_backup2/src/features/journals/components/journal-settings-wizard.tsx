"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PkpInput } from "@/components/ui/pkp-input";
import { PkpCheckbox } from "@/components/ui/pkp-checkbox";
import { toast } from "sonner";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
    createSectionAction,
    deleteSectionAction,
    enrollUserAction,
    getSectionsAction,
    getJournalUsersAction,
    getJournalPlugins,
    toggleJournalPlugin,
    getJournalSettingsAction,
    saveJournalSettingsAction
} from "@/app/(admin)/admin/site-management/hosted-journals/actions";
import PluginsTabClient, { Plugin } from "@/app/(admin)/admin/site-settings/tabs/PluginsTabClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type JournalSettingsWizardProps = {
    journalId: string;
    initialData?: any;
};

export function JournalSettingsWizard({ journalId, initialData }: JournalSettingsWizardProps) {
    const router = useRouter();
    const supabase = getSupabaseBrowserClient();
    const [activeTab, setActiveTab] = useState<'settings' | 'plugins' | 'users'>('settings');
    const [activeSection, setActiveSection] = useState<'masthead' | 'contact' | 'sections' | 'categories' | 'publisher' | 'installed' | 'gallery' | 'users'>('masthead');
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        // Identity
        title: initialData?.name || "Journal of Public Knowledge",
        initials: initialData?.initials || "JPK",
        abbreviation: initialData?.abbreviation || "JPK",
        description: initialData?.description || "",
        path: initialData?.path || "publicknowledge",
        isPublic: initialData?.enabled || true,
        // Contact
        contactName: initialData?.contactName || "",
        contactEmail: initialData?.contactEmail || "",
        contactPhone: initialData?.contactPhone || "",
        contactAffiliation: initialData?.contactAffiliation || "",
        supportName: initialData?.supportName || "",
        supportEmail: initialData?.supportEmail || "",
        supportPhone: initialData?.supportPhone || "",
        // Sections
        locales: [
            { code: 'en_US', name: 'English', ui: true, forms: true, submissions: true },
            { code: 'fr_CA', name: 'Français (Canada)', ui: true, forms: true, submissions: true },
            { code: 'ar', name: 'العربية', ui: true, forms: true, submissions: true },
        ],
        primaryLocale: 'en_US',
        // Search & Indexing
        searchDescription: "",
        customTags: "",
        // Publisher
        disableBulkEmails: [] as string[],
        // Appearance
        theme: 'default',
        typography: 'noto-sans',
        headerColor: '#1E6292',
        showJournalSummary: false,
        showHeaderBackground: false,
    });

    // Sections State (from existing implementation)
    const [sections, setSections] = useState<any[]>([]);
    const [newSection, setNewSection] = useState({ title: "", abbreviation: "", policy: "" });
    const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);

    // Users State (from existing implementation)
    const [users, setUsers] = useState<any[]>([]);
    const [enrollEmail, setEnrollEmail] = useState("");
    const [enrollRole, setEnrollRole] = useState("16"); // Default to Manager (16)

    // Plugins State
    const [plugins, setPlugins] = useState<Plugin[]>([]);

    const pathPrefix = typeof window !== 'undefined' ? `${window.location.origin}/index.php/` : '.../index.php/';

    // Data Fetching
    const fetchSettings = useCallback(async () => {
        setLoading(true);
        const result = await getJournalSettingsAction(journalId);
        if (result.success && result.data) {
            const data = result.data;
            setFormData(prev => ({
                ...prev,
                title: data.name || prev.title,
                description: data.description || prev.description,
                path: data.path || prev.path,
                isPublic: data.enabled ?? prev.isPublic,
                initials: data.initials || prev.initials,
                abbreviation: data.abbreviation || prev.abbreviation,
                contactName: data.contactName || prev.contactName,
                contactEmail: data.contactEmail || prev.contactEmail,
                contactPhone: data.contactPhone || prev.contactPhone,
                contactAffiliation: data.contactAffiliation || prev.contactAffiliation,
                supportName: data.supportName || prev.supportName,
                supportEmail: data.supportEmail || prev.supportEmail,
                supportPhone: data.supportPhone || prev.supportPhone,
                // New fields
                searchDescription: data.searchDescription || prev.searchDescription,
                customTags: data.customTags || prev.customTags,
                disableBulkEmails: data.disableBulkEmails ? JSON.parse(data.disableBulkEmails) : prev.disableBulkEmails,
                theme: data.theme || prev.theme,
                typography: data.typography || prev.typography,
                headerColor: data.headerColor || prev.headerColor,
                showJournalSummary: data.showJournalSummary === 'true',
                showHeaderBackground: data.showHeaderBackground === 'true',
                primaryLocale: data.primaryLocale || prev.primaryLocale,
                locales: data.locales ? JSON.parse(data.locales) : prev.locales,
            }));
        }
        setLoading(false);
    }, [journalId]);

    const fetchSections = useCallback(async () => {
        const result = await getSectionsAction(journalId);
        if (result.success) {
            setSections(result.data || []);
        }
    }, [journalId]);

    const fetchUsers = useCallback(async () => {
        const result = await getJournalUsersAction(journalId);
        if (result.success) {
            setUsers(result.data || []);
        }
    }, [journalId]);

    const fetchPlugins = useCallback(async () => {
        const result = await getJournalPlugins(journalId);
        setPlugins(result);
    }, [journalId]);

    useEffect(() => {
        // Always fetch settings on mount
        fetchSettings();
    }, [fetchSettings]);

    useEffect(() => {
        if (activeSection === "sections") {
            fetchSections();
        } else if (activeTab === "users") {
            fetchUsers();
        } else if (activeTab === "plugins") {
            fetchPlugins();
        }
    }, [activeTab, activeSection, fetchSections, fetchUsers, fetchPlugins]);

    const handleSave = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setLoading(true);
        try {
            const result = await saveJournalSettingsAction({
                journalId,
                name: formData.title,
                description: formData.description,
                path: formData.path,
                enabled: formData.isPublic,
                initials: formData.initials,
                abbreviation: formData.abbreviation,
                contactName: formData.contactName,
                contactEmail: formData.contactEmail,
                contactPhone: formData.contactPhone,
                contactAffiliation: formData.contactAffiliation,
                supportName: formData.supportName,
                supportEmail: formData.supportEmail,
                supportPhone: formData.supportPhone,
                // New fields
                searchDescription: formData.searchDescription,
                customTags: formData.customTags,
                disableBulkEmails: formData.disableBulkEmails,
                theme: formData.theme,
                typography: formData.typography,
                headerColor: formData.headerColor,
                showJournalSummary: formData.showJournalSummary,
                showHeaderBackground: formData.showHeaderBackground,
                primaryLocale: formData.primaryLocale,
                locales: formData.locales,
            });

            if (result.success) {
                toast.success("Settings saved successfully");

                // Update local state with returned data to ensure UI reflects changes immediately
                if (result.data) {
                    const data = result.data;
                    setFormData(prev => ({
                        ...prev,
                        title: data.name || prev.title,
                        description: data.description || prev.description,
                        path: data.path || prev.path,
                        isPublic: data.enabled ?? prev.isPublic,
                        initials: data.initials || prev.initials,
                        abbreviation: data.abbreviation || prev.abbreviation,
                        contactName: data.contactName || prev.contactName,
                        contactEmail: data.contactEmail || prev.contactEmail,
                        contactPhone: data.contactPhone || prev.contactPhone,
                        contactAffiliation: data.contactAffiliation || prev.contactAffiliation,
                        supportName: data.supportName || prev.supportName,
                        supportEmail: data.supportEmail || prev.supportEmail,
                        supportPhone: data.supportPhone || prev.supportPhone,
                        searchDescription: data.searchDescription || prev.searchDescription,
                        customTags: data.customTags || prev.customTags,
                        disableBulkEmails: data.disableBulkEmails ? JSON.parse(data.disableBulkEmails) : prev.disableBulkEmails,
                        theme: data.theme || prev.theme,
                        typography: data.typography || prev.typography,
                        headerColor: data.headerColor || prev.headerColor,
                        showJournalSummary: data.showJournalSummary === 'true',
                        showHeaderBackground: data.showHeaderBackground === 'true',
                        primaryLocale: data.primaryLocale || prev.primaryLocale,
                        locales: data.locales ? JSON.parse(data.locales) : prev.locales,
                    }));
                }

                router.refresh(); // Refresh server components
            } else {
                console.error("Save failed:", result.message);
                toast.error(result.message || "Failed to save settings");
            }
        } catch (error: any) {
            console.error("Error saving settings:", error);
            toast.error("Failed to save settings: " + (error?.message || "Unknown error"));
        } finally {
            setLoading(false);
        }
    };

    const handleCreateSection = async () => {
        setLoading(true);
        const result = await createSectionAction({
            journalId,
            title: newSection.title,
            abbreviation: newSection.abbreviation,
            policy: newSection.policy
        });

        if (result.success) {
            toast.success("Section created");
            setIsSectionModalOpen(false);
            setNewSection({ title: "", abbreviation: "", policy: "" });
            fetchSections();
        } else {
            toast.error(result.message);
        }
        setLoading(false);
    };

    const handleDeleteSection = async (sectionId: string) => {
        if (!confirm("Are you sure you want to delete this section?")) return;

        setLoading(true);
        const result = await deleteSectionAction(sectionId, journalId);
        if (result.success) {
            toast.success("Section deleted");
            fetchSections();
        } else {
            toast.error(result.message);
        }
        setLoading(false);
    };

    const handleEnrollUser = async () => {
        setLoading(true);
        const result = await enrollUserAction({
            journalId,
            email: enrollEmail,
            roleId: parseInt(enrollRole)
        });

        if (result.success) {
            toast.success("User enrolled");
            setEnrollEmail("");
            fetchUsers();
        } else {
            toast.error(result.message);
        }
        setLoading(false);
        setLoading(false);
    };

    const handleTogglePlugin = async (pluginId: string, enabled: boolean) => {
        return await toggleJournalPlugin(journalId, pluginId, enabled);
    };

    return (
        <div className="flex flex-col">
            {/* Main Tabs */}
            <div className="flex pt-4 border-b border-gray-200 bg-gray-100/50">
                <button
                    onClick={() => { setActiveTab('settings'); setActiveSection('masthead'); }}
                    style={{
                        padding: '0.75rem 1.5rem',
                        fontSize: '0.875rem',
                        fontWeight: 'bold',
                        backgroundColor: activeTab === 'settings' ? '#ffffff' : 'transparent',
                        color: activeTab === 'settings' ? '#333333' : '#006798',
                        borderTop: activeTab === 'settings' ? '4px solid #006798' : '4px solid transparent',
                        borderLeft: activeTab === 'settings' ? '1px solid #e5e5e5' : '1px solid transparent',
                        borderRight: activeTab === 'settings' ? '1px solid #e5e5e5' : '1px solid transparent',
                        borderBottom: activeTab === 'settings' ? '1px solid #ffffff' : 'none',
                        marginBottom: '-1px',
                        borderTopLeftRadius: '4px',
                        borderTopRightRadius: '4px',
                        cursor: 'pointer',
                    }}
                >
                    Journal Settings
                </button>
                <button
                    onClick={() => { setActiveTab('plugins'); setActiveSection('installed'); }}
                    style={{
                        padding: '0.75rem 1.5rem',
                        fontSize: '0.875rem',
                        fontWeight: 'bold',
                        backgroundColor: activeTab === 'plugins' ? '#ffffff' : 'transparent',
                        color: activeTab === 'plugins' ? '#333333' : '#006798',
                        borderTop: activeTab === 'plugins' ? '4px solid #006798' : '4px solid transparent',
                        borderLeft: activeTab === 'plugins' ? '1px solid #e5e5e5' : '1px solid transparent',
                        borderRight: activeTab === 'plugins' ? '1px solid #e5e5e5' : '1px solid transparent',
                        borderBottom: activeTab === 'plugins' ? '1px solid #ffffff' : 'none',
                        marginBottom: '-1px',
                        borderTopLeftRadius: '4px',
                        borderTopRightRadius: '4px',
                        cursor: 'pointer',
                    }}
                >
                    Plugins
                </button>
                <button
                    onClick={() => { setActiveTab('users'); setActiveSection('users' as any); }}
                    style={{
                        padding: '0.75rem 1.5rem',
                        fontSize: '0.875rem',
                        fontWeight: 'bold',
                        backgroundColor: activeTab === 'users' ? '#ffffff' : 'transparent',
                        color: activeTab === 'users' ? '#333333' : '#006798',
                        borderTop: activeTab === 'users' ? '4px solid #006798' : '4px solid transparent',
                        borderLeft: activeTab === 'users' ? '1px solid #e5e5e5' : '1px solid transparent',
                        borderRight: activeTab === 'users' ? '1px solid #e5e5e5' : '1px solid transparent',
                        borderBottom: activeTab === 'users' ? '1px solid #ffffff' : 'none',
                        marginBottom: '-1px',
                        borderTopLeftRadius: '4px',
                        borderTopRightRadius: '4px',
                        cursor: 'pointer',
                    }}
                >
                    Users
                </button>
            </div>

            <div className="bg-white border border-gray-200 shadow-sm rounded-b-lg rounded-tr-lg min-h-[500px] flex flex-col relative z-10">
                {activeTab === 'settings' && (
                    <div className="flex flex-1">
                        {/* Sidebar Navigation */}
                        <div className="w-64 border-r border-gray-200 bg-white">
                            <nav className="py-2">
                                {[
                                    { id: 'masthead', label: 'Journal' },
                                    { id: 'contact', label: 'Appearance' },
                                    { id: 'sections', label: 'Languages' },
                                    { id: 'categories', label: 'Search Indexing' },
                                    { id: 'publisher', label: 'Restrict Bulk Emails' },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveSection(item.id as any)}
                                        style={{
                                            display: 'block',
                                            width: '100%',
                                            textAlign: 'left',
                                            padding: '0.75rem 1.5rem',
                                            fontSize: '0.9375rem',
                                            border: 'none',
                                            background: 'transparent',
                                            color: activeSection === item.id ? '#007ab2' : '#333',
                                            fontWeight: activeSection === item.id ? 600 : 400,
                                            cursor: 'pointer',
                                            borderLeft: activeSection === item.id ? '4px solid #007ab2' : '4px solid transparent',
                                            transition: 'all 0.15s ease',
                                            marginBottom: '1px'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (activeSection !== item.id) {
                                                e.currentTarget.style.backgroundColor = '#f8f8f8';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (activeSection !== item.id) {
                                                e.currentTarget.style.backgroundColor = 'transparent';
                                            }
                                        }}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 p-8">
                            {/* Section heading removed - not needed as per OJS 3.3 */}

                            <form onSubmit={handleSave} className="space-y-6 w-full">
                                {activeSection === 'masthead' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-bold text-[#002C40] mb-2">
                                                Journal title <span className="text-red-600">*</span>
                                            </label>
                                            <PkpInput
                                                value={formData.title}
                                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-[#002C40] mb-2">
                                                Journal initials <span className="text-red-600">*</span>
                                            </label>
                                            <PkpInput
                                                value={formData.initials}
                                                onChange={(e) => setFormData({ ...formData, initials: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-[#002C40] mb-2">
                                                Journal Abbreviation
                                            </label>
                                            <PkpInput
                                                value={formData.abbreviation}
                                                onChange={(e) => setFormData({ ...formData, abbreviation: e.target.value })}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-[#002C40] mb-2">
                                                Journal description
                                            </label>
                                            <textarea
                                                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#006798] focus:ring-1 focus:ring-[#006798] h-32"
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            />
                                        </div>

                                        <div className="relative">
                                            <label className="block text-sm font-bold text-[#002C40] mb-2">
                                                Path <span className="text-red-600">*</span>
                                            </label>
                                            <div className="relative flex items-center">
                                                <div className="absolute left-3 text-gray-500 text-sm select-none pointer-events-none">
                                                    {pathPrefix}
                                                </div>
                                                <PkpInput
                                                    value={formData.path}
                                                    onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                                                    required
                                                    style={{ paddingLeft: `${pathPrefix.length * 7 + 10}px` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="border-t border-gray-200 pt-4 mt-4">
                                            <label className="block text-sm font-bold text-[#002C40] mb-2">
                                                Enable
                                            </label>
                                            <div className="border border-[#e5e5e5] rounded p-4">
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <PkpCheckbox
                                                        checked={formData.isPublic}
                                                        onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                                                    />
                                                    <span className="text-sm text-gray-700">
                                                        Enable this journal to appear publicly on the site
                                                    </span>
                                                </label>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {activeSection === 'contact' && (
                                    <>
                                        {/* Theme */}
                                        <div className="mb-8">
                                            <label className="block text-sm font-bold text-[#002C40] mb-2">
                                                Theme
                                            </label>
                                            <p className="text-sm text-gray-600 mb-3">
                                                New themes may be installed from the Plugins tab at the top of this page.
                                            </p>
                                            <select
                                                value={formData.theme}
                                                onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                                                className="w-full max-w-md px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#006798] focus:ring-1 focus:ring-[#006798]"
                                            >
                                                <option value="default">Default Theme</option>
                                                <option value="classic">Classic Theme</option>
                                                <option value="modern">Modern Theme</option>
                                            </select>
                                        </div>

                                        {/* Typography */}
                                        <div className="mb-8 border border-gray-300 rounded p-4">
                                            <h3 className="text-sm font-bold text-[#002C40] mb-2">Typography</h3>
                                            <p className="text-sm text-gray-600 mb-4">
                                                Choose a font combination that suits this journal.
                                            </p>
                                            <div className="space-y-3">
                                                {[
                                                    { value: 'noto-sans', label: 'Noto Sans: A digital-native font designed by Google for extensive language support.' },
                                                    { value: 'noto-serif', label: 'Noto Serif: A serif variant of Google\'s digital-native font.' },
                                                    { value: 'noto-serif-sans', label: 'Noto Serif/Noto Sans: A complementary pairing with serif headings and sans-serif body text.' },
                                                    { value: 'noto-sans-serif', label: 'Noto Sans/Noto Serif: A complementary pairing with sans-serif headings and serif body text.' },
                                                    { value: 'lato', label: 'Lato: A popular modern sans-serif font.' },
                                                    { value: 'lora', label: 'Lora: A wide-set serif font good for reading online.' },
                                                    { value: 'lora-open-sans', label: 'Lora/Open Sans: A complimentary pairing with serif headings and sans-serif body text.' },
                                                ].map((option) => (
                                                    <label key={option.value} className="flex items-start gap-3 cursor-pointer">
                                                        <input
                                                            type="radio"
                                                            name="typography"
                                                            value={option.value}
                                                            checked={formData.typography === option.value}
                                                            onChange={(e) => setFormData({ ...formData, typography: e.target.value })}
                                                            className="mt-1"
                                                            style={{ accentColor: '#d32f2f' }}
                                                        />
                                                        <span className="text-sm text-gray-700">{option.label}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Colour */}
                                        <div className="mb-8">
                                            <h3 className="text-sm font-bold text-[#002C40] mb-2">Colour</h3>
                                            <p className="text-sm text-gray-600 mb-3">
                                                Choose a colour for the header.
                                            </p>
                                            <div className="max-w-xs">
                                                <input
                                                    type="color"
                                                    value={formData.headerColor}
                                                    onChange={(e) => setFormData({ ...formData, headerColor: e.target.value })}
                                                    className="w-full h-32 cursor-pointer border border-gray-300 rounded"
                                                />
                                                <div className="mt-3 flex items-center gap-2">
                                                    <input
                                                        type="text"
                                                        value={formData.headerColor}
                                                        onChange={(e) => setFormData({ ...formData, headerColor: e.target.value })}
                                                        className="flex-1 px-3 py-2 border border-gray-300 rounded text-center font-mono text-sm"
                                                        placeholder="#1E6292"
                                                    />
                                                </div>
                                                <p className="text-xs text-gray-500 text-center mt-2">HEX</p>
                                            </div>
                                        </div>

                                        {/* Journal Summary */}
                                        <div className="mb-8 border border-gray-300 rounded p-4">
                                            <h3 className="text-sm font-bold text-[#002C40] mb-3">Journal Summary</h3>
                                            <label className="flex items-start gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.showJournalSummary}
                                                    onChange={(e) => setFormData({ ...formData, showJournalSummary: e.target.checked })}
                                                    className="mt-1"
                                                />
                                                <span className="text-sm text-gray-700">
                                                    Show the journal summary on the homepage.
                                                </span>
                                            </label>
                                        </div>

                                        {/* Header Background Image */}
                                        <div className="mb-8 border border-gray-300 rounded p-4">
                                            <h3 className="text-sm font-bold text-[#002C40] mb-3">Header Background Image</h3>
                                            <p className="text-sm text-gray-600 mb-3">
                                                When a homepage image has been uploaded, display it in the background of the header instead of it's usual position on the homepage.
                                            </p>
                                            <label className="flex items-start gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.showHeaderBackground}
                                                    onChange={(e) => setFormData({ ...formData, showHeaderBackground: e.target.checked })}
                                                    className="mt-1"
                                                />
                                                <span className="text-sm text-gray-700">
                                                    Show the homepage image as the header background.
                                                </span>
                                            </label>
                                        </div>
                                    </>
                                )}

                                {activeSection === 'sections' && (
                                    <div>
                                        <h2 className="text-xl font-bold text-[#002C40] mb-6">Languages</h2>

                                        {/* Languages Table */}
                                        <div className="border border-gray-300 rounded overflow-hidden">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="bg-gray-50 border-b border-gray-300">
                                                        <th className="text-left px-4 py-3 text-sm font-bold text-[#002C40]">Locale</th>
                                                        <th className="text-center px-4 py-3 text-sm font-bold text-[#002C40] w-32">Primary locale</th>
                                                        <th className="text-center px-4 py-3 text-sm font-bold text-[#002C40] w-24">UI</th>
                                                        <th className="text-center px-4 py-3 text-sm font-bold text-[#002C40] w-24">Forms</th>
                                                        <th className="text-center px-4 py-3 text-sm font-bold text-[#002C40] w-32">Submissions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {formData.locales.map((locale, index) => (
                                                        <tr key={locale.code} className="border-b border-gray-200 hover:bg-gray-50">
                                                            <td className="px-4 py-3">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-blue-600 cursor-pointer">▶</span>
                                                                    <span className="text-sm text-gray-700">{locale.name}</span>
                                                                </div>
                                                            </td>
                                                            <td className="text-center px-4 py-3">
                                                                <input
                                                                    type="radio"
                                                                    name="primaryLocale"
                                                                    checked={formData.primaryLocale === locale.code}
                                                                    onChange={() => setFormData({ ...formData, primaryLocale: locale.code })}
                                                                    className="cursor-pointer"
                                                                    style={{ accentColor: '#d32f2f' }}
                                                                />
                                                            </td>
                                                            <td className="text-center px-4 py-3">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={locale.ui}
                                                                    onChange={(e) => {
                                                                        const newLocales = [...formData.locales];
                                                                        newLocales[index].ui = e.target.checked;
                                                                        setFormData({ ...formData, locales: newLocales });
                                                                    }}
                                                                    className="cursor-pointer"
                                                                    style={{ accentColor: '#d32f2f' }}
                                                                />
                                                            </td>
                                                            <td className="text-center px-4 py-3">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={locale.forms}
                                                                    onChange={(e) => {
                                                                        const newLocales = [...formData.locales];
                                                                        newLocales[index].forms = e.target.checked;
                                                                        setFormData({ ...formData, locales: newLocales });
                                                                    }}
                                                                    className="cursor-pointer"
                                                                    style={{ accentColor: '#d32f2f' }}
                                                                />
                                                            </td>
                                                            <td className="text-center px-4 py-3">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={locale.submissions}
                                                                    onChange={(e) => {
                                                                        const newLocales = [...formData.locales];
                                                                        newLocales[index].submissions = e.target.checked;
                                                                        setFormData({ ...formData, locales: newLocales });
                                                                    }}
                                                                    className="cursor-pointer"
                                                                    style={{ accentColor: '#d32f2f' }}
                                                                />
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {activeSection === 'categories' && (
                                    <>
                                        <div className="mb-6">
                                            <h3 className="text-lg font-bold text-[#002C40] mb-2">Search Indexing</h3>
                                            <p className="text-sm text-gray-700 mb-4">
                                                Help search engines like Google discover and display your site. You are encouraged to submit your <a href="#" className="text-[#006798] underline">sitemap</a>.
                                            </p>
                                        </div>

                                        <div className="mb-6">
                                            <label className="block text-sm font-bold text-[#002C40] mb-2 flex items-center gap-1">
                                                Description
                                                <span className="text-gray-400 cursor-help" title="Description for search engines">?</span>
                                            </label>
                                            <PkpInput
                                                value={formData.searchDescription}
                                                onChange={(e) => setFormData({ ...formData, searchDescription: e.target.value })}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-[#002C40] mb-2 flex items-center gap-1">
                                                Custom Tags
                                                <span className="text-gray-400 cursor-help" title="Custom meta tags">?</span>
                                            </label>
                                            <textarea
                                                className="w-full p-2 border border-[#e5e5e5] rounded text-sm focus:outline-none focus:border-[#006798] transition-colors"
                                                rows={6}
                                                value={formData.customTags}
                                                onChange={(e) => setFormData({ ...formData, customTags: e.target.value })}
                                            />
                                        </div>
                                    </>
                                )}

                                {activeSection === 'publisher' && (
                                    <div className="border border-[#e5e5e5] rounded p-4">
                                        <h3 className="font-bold text-[#002C40] mb-4 border-b border-[#e5e5e5] pb-2">Disable Roles</h3>
                                        <p className="text-sm text-gray-700 mb-4">
                                            A journal manager will be unable to send bulk emails to any of the roles selected below. Use this setting to limit abuse of the email notification feature. For example, it may be safer to disable bulk emails to readers, authors, or other large user groups that have not consented to receive such emails.
                                        </p>
                                        <p className="text-sm text-gray-700 mb-6">
                                            The bulk email feature can be disabled completely for this journal in <a href="#" className="text-[#006798] underline">Admin {'>'} Site Settings</a>.
                                        </p>

                                        <div className="space-y-2">
                                            {[
                                                "Journal manager", "Journal editor", "Production editor", "Section editor",
                                                "Guest editor", "Copyeditor", "Designer", "Funding coordinator", "Indexer",
                                                "Layout Editor", "Marketing and sales coordinator", "Proofreader", "Author",
                                                "Translator", "Reviewer", "Reader", "Subscription Manager"
                                            ].map((role) => (
                                                <label key={role} className="flex items-center gap-2 cursor-pointer">
                                                    <PkpCheckbox
                                                        checked={formData.disableBulkEmails.includes(role)}
                                                        onChange={(e) => {
                                                            const newRoles = e.target.checked
                                                                ? [...formData.disableBulkEmails, role]
                                                                : formData.disableBulkEmails.filter(r => r !== role);
                                                            setFormData({ ...formData, disableBulkEmails: newRoles });
                                                        }}
                                                    />
                                                    <span className="text-sm text-gray-700">{role}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Save Button */}
                                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                                    <div className="text-sm text-gray-500">
                                        {loading && <span>Saving...</span>}
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                toast.info("Refreshing data...");
                                                fetchSettings();
                                                router.refresh();
                                            }}
                                            disabled={loading}
                                        >
                                            Refresh Data
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={loading}
                                            className="bg-[#006798] hover:bg-[#005a87] text-white font-semibold px-4 py-2 rounded shadow-sm"
                                        >
                                            {loading ? 'Saving...' : 'Save'}
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="p-8 w-full">
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
                            <h4 className="font-medium mb-4 text-[#002C40]">Enroll Existing User</h4>
                            <div className="flex gap-3">
                                <div className="flex-1">
                                    <Input
                                        placeholder="Search by email..."
                                        value={enrollEmail}
                                        onChange={(e) => setEnrollEmail(e.target.value)}
                                        className="bg-white"
                                    />
                                </div>
                                <select
                                    className="h-10 rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    value={enrollRole}
                                    onChange={(e) => setEnrollRole(e.target.value)}
                                >
                                    <option value="16">Journal Manager</option>
                                    <option value="17">Journal Editor</option>
                                </select>
                                <Button onClick={handleEnrollUser} disabled={loading} className="bg-[#006798] hover:bg-[#005a87]">
                                    Enroll
                                </Button>
                            </div>
                        </div>

                        <div className="border rounded-md overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-50">
                                        <TableHead className="font-bold text-[#002C40]">Name</TableHead>
                                        <TableHead className="font-bold text-[#002C40]">Email</TableHead>
                                        <TableHead className="font-bold text-[#002C40]">Role</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center text-gray-500 py-8">
                                                No users enrolled yet.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        users.map((user, idx) => (
                                            <TableRow key={idx}>
                                                <TableCell className="font-medium">{user.name}</TableCell>
                                                <TableCell>{user.email}</TableCell>
                                                <TableCell>
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                        {user.role}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                )}

                {activeTab === 'plugins' && (
                    <div className="flex flex-col flex-1">
                        {/* Horizontal Sub-tabs */}
                        <div className="flex border-b border-gray-200 bg-white px-8 pt-6">
                            {[
                                { id: 'installed', label: 'Installed Plugins' },
                                { id: 'gallery', label: 'Plugin Gallery' },
                            ].map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveSection(item.id as any)}
                                    style={{
                                        padding: '0.75rem 1.5rem',
                                        fontSize: '0.875rem',
                                        fontWeight: 'bold',
                                        backgroundColor: 'transparent',
                                        color: activeSection === item.id ? '#007ab2' : '#666',
                                        border: 'none',
                                        borderBottom: activeSection === item.id ? '3px solid #007ab2' : '3px solid transparent',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        marginBottom: '-1px'
                                    }}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        {/* Main Content Area */}
                        <div className="flex-1 p-8">
                            {activeSection === 'installed' && (
                                <div>
                                    <PluginsTabClient items={plugins} onTogglePlugin={handleTogglePlugin} />
                                </div>
                            )}

                            {activeSection === 'gallery' && (
                                <div>
                                    {/* Gallery Plugins List */}
                                    <div className="space-y-4">
                                        {[
                                            {
                                                name: 'ORCID Profile Plugin',
                                                author: 'Public Knowledge Project',
                                                version: '1.2.0',
                                                compatibility: 'OJS 3.3.0+',
                                                description: 'This plugin adds ORCID integration to OJS, allowing authors to connect their ORCID iD and automatically populate their profile information.',
                                                category: 'Generic Plugins',
                                                installed: false
                                            },
                                            {
                                                name: 'Crossref Reference Linking Plugin',
                                                author: 'Public Knowledge Project',
                                                version: '2.0.1',
                                                compatibility: 'OJS 3.3.0+',
                                                description: 'Automatically add Crossref reference linking to your published articles to improve discoverability and citation tracking.',
                                                category: 'Generic Plugins',
                                                installed: false
                                            },
                                            {
                                                name: 'Google Scholar Indexing Plugin',
                                                author: 'Public Knowledge Project',
                                                version: '1.1.0',
                                                compatibility: 'OJS 3.2.0+',
                                                description: 'Enhance your journal\'s visibility by optimizing metadata for Google Scholar indexing.',
                                                category: 'Metadata Plugins',
                                                installed: false
                                            },
                                            {
                                                name: 'Usage Statistics Plugin',
                                                author: 'Public Knowledge Project',
                                                version: '3.0.0',
                                                compatibility: 'OJS 3.3.0+',
                                                description: 'Track and display article usage statistics including views and downloads with detailed analytics.',
                                                category: 'Reports & Tools',
                                                installed: false
                                            },
                                            {
                                                name: 'DOI Plugin',
                                                author: 'Public Knowledge Project',
                                                version: '1.0.2',
                                                compatibility: 'OJS 3.3.0+',
                                                description: 'Assign and manage Digital Object Identifiers (DOIs) for your published articles.',
                                                category: 'Generic Plugins',
                                                installed: false
                                            }
                                        ].map((plugin, index) => (
                                            <div
                                                key={index}
                                                style={{
                                                    padding: '1.5rem',
                                                    border: '1px solid #dee2e6',
                                                    borderRadius: '6px',
                                                    backgroundColor: '#fff',
                                                    transition: 'box-shadow 0.2s',
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.boxShadow = 'none';
                                                }}
                                            >
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                                                    <div style={{ flex: 1 }}>
                                                        <h3 style={{
                                                            fontSize: '1rem',
                                                            fontWeight: 600,
                                                            color: '#000',
                                                            marginTop: 0,
                                                            marginBottom: '0.5rem'
                                                        }}>
                                                            {plugin.name}
                                                        </h3>
                                                        <div style={{
                                                            display: 'flex',
                                                            gap: '1rem',
                                                            fontSize: '0.75rem',
                                                            color: '#666',
                                                            marginBottom: '0.75rem'
                                                        }}>
                                                            <span><strong>Author:</strong> {plugin.author}</span>
                                                            <span><strong>Version:</strong> {plugin.version}</span>
                                                            <span><strong>Compatibility:</strong> {plugin.compatibility}</span>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => toast.info(`Installing ${plugin.name}...`)}
                                                        style={{
                                                            padding: '0.5rem 1rem',
                                                            backgroundColor: '#006798',
                                                            color: '#fff',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            fontSize: '0.875rem',
                                                            fontWeight: 600,
                                                            cursor: 'pointer',
                                                            whiteSpace: 'nowrap'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.backgroundColor = '#005580';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.backgroundColor = '#006798';
                                                        }}
                                                    >
                                                        Install
                                                    </button>
                                                </div>
                                                <p style={{
                                                    fontSize: '0.875rem',
                                                    color: '#333',
                                                    lineHeight: 1.6,
                                                    margin: 0
                                                }}>
                                                    {plugin.description}
                                                </p>
                                                <div style={{
                                                    marginTop: '0.75rem',
                                                    paddingTop: '0.75rem',
                                                    borderTop: '1px solid #f0f0f0'
                                                }}>
                                                    <span style={{
                                                        display: 'inline-block',
                                                        padding: '0.25rem 0.75rem',
                                                        backgroundColor: '#e3f2fd',
                                                        color: '#1976d2',
                                                        borderRadius: '12px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 500
                                                    }}>
                                                        {plugin.category}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Info Box */}
                                    <div style={{
                                        marginTop: '2rem',
                                        padding: '1rem',
                                        backgroundColor: '#fff3cd',
                                        border: '1px solid #ffc107',
                                        borderRadius: '6px',
                                        display: 'flex',
                                        gap: '0.75rem'
                                    }}>
                                        <span style={{ color: '#856404', fontSize: '1.25rem' }}>ℹ️</span>
                                        <div>
                                            <p style={{
                                                fontSize: '0.875rem',
                                                color: '#856404',
                                                margin: 0,
                                                lineHeight: 1.5
                                            }}>
                                                <strong>Note:</strong> Plugin installation is currently in demo mode. In production, plugins will be downloaded from the official OJS plugin repository and installed automatically.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
