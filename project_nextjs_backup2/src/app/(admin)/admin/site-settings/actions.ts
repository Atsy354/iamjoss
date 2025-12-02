"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { PLUGIN_CATALOG } from "./data";

import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireSiteAdmin } from "@/lib/permissions";

const settingsSchema = z.object({
  title: z.string().trim().min(1),
  redirect: z.string().trim().optional().nullable(),
  minPasswordLength: z.coerce.number().int().min(6).max(64).default(8),
});

export type SiteSettings = z.infer<typeof settingsSchema>;

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("title,redirect,minPasswordLength")
      .eq("id", "site")
      .single();

    if (error) {
      if ((error as { code?: string }).code === "42P01") {
        return { title: "iamJOS", redirect: null, minPasswordLength: 8 };
      }
      return { title: "iamJOS", redirect: null, minPasswordLength: 8 };
    }

    const mappedData = {
      title: (data as any)?.title ?? (data as any)?.site_title ?? "iamJOS",
      redirect: (data as any)?.redirect ?? (data as any)?.redirect_journal_id ?? null,
      minPasswordLength: (data as any)?.minPasswordLength ?? (data as any)?.min_password_length ?? 8,
    };

    const parsed = settingsSchema.safeParse(mappedData);
    if (!parsed.success) {
      return { title: "iamJOS", redirect: null, minPasswordLength: 8 };
    }
    return parsed.data;
  } catch {
    return { title: "iamJOS", redirect: null, minPasswordLength: 8 };
  }
}

export async function updateSiteSettingsAction(formData: FormData): Promise<{ success: boolean; message?: string }> {
  try {
    await requireSiteAdmin();
    const values = settingsSchema.safeParse({
      title: (formData.get("title") as string | null) ?? "",
      redirect: (formData.get("redirect") as string | null) || null,
      minPasswordLength: (formData.get("minPasswordLength") as string | null) ?? "8",
    });
    if (!values.success) {
      return { success: false, message: "Validasi gagal." };
    }

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert({ id: "site", ...values.data }, { onConflict: "id" });

    if (error) {
      return { success: false, message: "Gagal menyimpan pengaturan." };
    }

    revalidatePath("/admin/site-settings/site-setup");
    return { success: true };
  } catch {
    return { success: false, message: "Terjadi kesalahan server." };
  }
}

const appearanceSetupSchema = z.object({
  pageHeaderTitleImage: z.string().trim().optional().default(""),
  pageFooter: z.string().trim().optional().default(""),
  sidebar: z.array(z.string()).optional().default([]),
  styleSheet: z.string().trim().optional().default(""),
  theme: z.string().trim().optional().default("default"),
});

export type SiteAppearanceSetup = z.infer<typeof appearanceSetupSchema>;

export async function getSiteAppearanceSetup(): Promise<SiteAppearanceSetup> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("site_appearance")
      .select("pageHeaderTitleImage,pageFooter,sidebar,styleSheet,theme")
      .eq("id", "site")
      .single();
    if (error) {
      const { data: oldData } = await supabase
        .from("site_appearance")
        .select("logo_url,page_footer,sidebar_blocks,stylesheet_url")
        .eq("id", "site")
        .single();
      if (oldData) {
        return {
          pageHeaderTitleImage: (oldData as any)?.logo_url ?? "",
          pageFooter: (oldData as any)?.page_footer ?? "",
          sidebar: Array.isArray((oldData as any)?.sidebar_blocks) ? (oldData as any).sidebar_blocks : [],
          styleSheet: (oldData as any)?.stylesheet_url ?? "",
          theme: "default",
        };
      }
      return { pageHeaderTitleImage: "", pageFooter: "", sidebar: [], styleSheet: "", theme: "default" };
    }
    const parsed = appearanceSetupSchema.safeParse({
      pageHeaderTitleImage: (data as any)?.pageHeaderTitleImage ?? (data as any)?.logo_url ?? "",
      pageFooter: (data as any)?.pageFooter ?? (data as any)?.page_footer ?? "",
      sidebar: Array.isArray((data as any)?.sidebar)
        ? (data as any).sidebar
        : Array.isArray((data as any)?.sidebar_blocks)
          ? (data as any).sidebar_blocks
          : [],
      styleSheet: (data as any)?.styleSheet ?? (data as any)?.stylesheet_url ?? "",
      theme: (data as any)?.theme ?? "default",
    });
    if (!parsed.success) {
      return { pageHeaderTitleImage: "", pageFooter: "", sidebar: [], styleSheet: "", theme: "default" };
    }
    return parsed.data;
  } catch {
    return { pageHeaderTitleImage: "", pageFooter: "", sidebar: [], styleSheet: "", theme: "default" };
  }
}

export async function updateSiteAppearanceSetupAction(formData: FormData): Promise<void> {
  try {
    await requireSiteAdmin();
    const sidebarBlocks = formData.getAll("sidebar").map((x) => String(x));
    const values = appearanceSetupSchema.safeParse({
      pageHeaderTitleImage: (formData.get("pageHeaderTitleImage") as string | null) ?? "",
      pageFooter: (formData.get("pageFooter") as string | null) ?? "",
      sidebar: sidebarBlocks,
      styleSheet: (formData.get("styleSheet") as string | null) ?? "",
      theme: (formData.get("theme") as string | null) ?? "default",
    });
    if (!values.success) {
      return;
    }
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("site_appearance")
      .upsert(
        {
          id: "site",
          pageHeaderTitleImage: values.data.pageHeaderTitleImage,
          pageFooter: values.data.pageFooter,
          sidebar: values.data.sidebar,
          styleSheet: values.data.styleSheet,
          theme: values.data.theme,
        },
        { onConflict: "id" }
      );
    if (error) {
      return;
    }
    revalidatePath("/admin/site-settings/appearance/setup");
  } catch {
    return;
  }
}

export async function getSitePlugins() {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("site_plugins")
      .select("id,enabled,name,description,category");

    const catalogMap = new Map(PLUGIN_CATALOG.map((plugin) => [plugin.id, plugin]));

    if (!error && data) {
      for (const row of data) {
        catalogMap.set(row.id, {
          id: row.id,
          name: row.name ?? catalogMap.get(row.id)?.name ?? row.id,
          description: row.description ?? catalogMap.get(row.id)?.description ?? "",
          category: row.category ?? catalogMap.get(row.id)?.category ?? "generic",
          enabled: Boolean(row.enabled ?? catalogMap.get(row.id)?.enabled ?? false),
        });
      }
    }
    return Array.from(catalogMap.values());
  } catch {
    return PLUGIN_CATALOG;
  }
}

export async function toggleSitePluginAction(formData: FormData): Promise<{ success: boolean; message?: string }> {
  try {
    await requireSiteAdmin();
    const id = (formData.get("plugin_id") as string | null) ?? "";
    const enabled = (formData.get("enabled") as string | null) === "true";
    if (!id) {
      return { success: false, message: "Plugin ID diperlukan" };
    }
    const meta = PLUGIN_CATALOG.find((plugin) => plugin.id === id);
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("site_plugins")
      .upsert(
        {
          id,
          enabled,
          name: meta?.name ?? id,
          description: meta?.description ?? "",
          category: meta?.category ?? "generic",
        },
        { onConflict: "id" },
      );
    if (error) {
      return { success: false, message: "Gagal mengubah status plugin" };
    }
    revalidatePath("/admin/site-settings/plugins");
    return { success: true };
  } catch {
    return { success: false, message: "Terjadi kesalahan saat mengubah status plugin" };
  }
}

const informationSchema = z.object({
  about: z.string().trim().optional().default(""),
  contactName: z.string().trim().min(1),
  contactEmail: z.string().email(),
  privacyStatement: z.string().trim().optional().default(""),
});

export type SiteInformation = z.infer<typeof informationSchema>;

export async function getSiteInformation(): Promise<SiteInformation> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("site_information")
      .select("about,contactName,contactEmail,privacyStatement")
      .eq("id", "site")
      .single();
    if (error) {
      const { data: oldData } = await supabase
        .from("site_information")
        .select("about,contact_name,contact_email,privacy_statement")
        .eq("id", "site")
        .single();
      if (oldData) {
        return {
          about: (oldData as any)?.about ?? "",
          contactName: (oldData as any)?.contact_name ?? (oldData as any)?.contactName ?? "",
          contactEmail: (oldData as any)?.contact_email ?? (oldData as any)?.contactEmail ?? "",
          privacyStatement: (oldData as any)?.privacy_statement ?? (oldData as any)?.privacyStatement ?? "",
        };
      }
      return {
        about: "",
        contactName: "",
        contactEmail: "",
        privacyStatement: "",
      };
    }
    const parsed = informationSchema.safeParse({
      about: (data as any)?.about ?? "",
      contactName: (data as any)?.contactName ?? (data as any)?.contact_name ?? "",
      contactEmail: (data as any)?.contactEmail ?? (data as any)?.contact_email ?? "",
      privacyStatement: (data as any)?.privacyStatement ?? (data as any)?.privacy_statement ?? "",
    });
    if (!parsed.success) {
      return {
        about: "",
        contactName: "",
        contactEmail: "",
        privacyStatement: "",
      };
    }
    return parsed.data;
  } catch {
    return {
      about: "",
      contactName: "",
      contactEmail: "",
      privacyStatement: "",
    };
  }
}

export async function updateSiteInformationAction(formData: FormData): Promise<void> {
  try {
    await requireSiteAdmin();
    const values = informationSchema.safeParse({
      about: (formData.get("about") as string | null) ?? "",
      contactName: (formData.get("contactName") as string | null) ?? "",
      contactEmail: (formData.get("contactEmail") as string | null) ?? "",
      privacyStatement: (formData.get("privacyStatement") as string | null) ?? "",
    });
    if (!values.success) {
      return;
    }
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("site_information")
      .upsert({ id: "site", ...values.data }, { onConflict: "id" });
    if (error) {
      return;
    }
    revalidatePath("/admin/site-settings/site-setup/information");
  } catch {
    return;
  }
}

const languagesSchema = z.object({
  default_locale: z.string().trim().min(1),
  enabled_locales: z.array(z.string().trim()).min(1),
});

export type SiteLanguages = z.infer<typeof languagesSchema>;

export async function getSiteLanguages(): Promise<SiteLanguages> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("site_languages")
      .select("default_locale,enabled_locales")
      .eq("id", "site")
      .single();
    if (error) {
      return { default_locale: "en", enabled_locales: ["id", "en", "es"] };
    }
    const enabled = Array.isArray((data as { enabled_locales?: unknown }).enabled_locales)
      ? ((data as { enabled_locales: string[] }).enabled_locales)
      : [];
    const parsed = languagesSchema.safeParse({
      default_locale: (data as { default_locale?: string }).default_locale ?? "en",
      enabled_locales: enabled.length ? enabled : ["id", "en", "es"],
    });
    if (!parsed.success) {
      return { default_locale: "en", enabled_locales: ["id", "en", "es"] };
    }
    return parsed.data;
  } catch {
    return { default_locale: "en", enabled_locales: ["id", "en", "es"] };
  }
}

export async function updateSiteLanguagesAction(formData: FormData): Promise<void> {
  try {
    await requireSiteAdmin();
    const entries = formData.getAll("enabled_locales").map((x) => String(x));
    const values = languagesSchema.safeParse({
      default_locale: (formData.get("default_locale") as string | null) ?? "en",
      enabled_locales: entries.length ? entries : ["en"],
    });
    if (!values.success) {
      return;
    }
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("site_languages")
      .upsert({ id: "site", default_locale: values.data.default_locale, enabled_locales: values.data.enabled_locales }, { onConflict: "id" });
    if (error) {
      return;
    }
    revalidatePath("/admin/site-settings/site-setup/languages");
  } catch {
    return;
  }
}

type UpdateResult = { ok: true } | { ok: false; message: string };

export async function installLocaleAction(localeCode: string): Promise<UpdateResult> {
  try {
    await requireSiteAdmin();
    const current = await getSiteLanguages();
    if (current.enabled_locales.includes(localeCode)) {
      return { ok: false, message: "Bahasa ini sudah terinstall." };
    }
    const updatedLocales = [...current.enabled_locales, localeCode];
    const values = languagesSchema.safeParse({
      default_locale: current.default_locale,
      enabled_locales: updatedLocales,
    });
    if (!values.success) {
      return { ok: false, message: "Kode bahasa tidak valid." };
    }
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("site_languages")
      .upsert({ id: "site", default_locale: values.data.default_locale, enabled_locales: values.data.enabled_locales }, { onConflict: "id" });
    if (error) {
      return { ok: false, message: "Tidak dapat menginstall bahasa." };
    }
    revalidatePath("/admin/site-settings/site-setup/languages");
    return { ok: true };
  } catch {
    return { ok: false, message: "Kesalahan saat menginstall bahasa." };
  }
}

const navigationSchema = z.object({
  primary: z.array(z.string().trim()),
  user: z.array(z.string().trim()),
});

export type SiteNavigation = z.infer<typeof navigationSchema>;

export async function getSiteNavigation(): Promise<SiteNavigation> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("site_navigation")
      .select("primary_items,user_items")
      .eq("id", "site")
      .single();
    if (error) {
      return { primary: ["Home", "About", "Login", "Register"], user: ["Dashboard", "Profile", "Logout"] };
    }
    const parsed = navigationSchema.safeParse({
      primary: (data as { primary_items?: string[] }).primary_items ?? ["Home", "About", "Login", "Register"],
      user: (data as { user_items?: string[] }).user_items ?? ["Dashboard", "Profile", "Logout"],
    });
    if (!parsed.success) {
      return { primary: ["Home", "About", "Login", "Register"], user: ["Dashboard", "Profile", "Logout"] };
    }
    return parsed.data;
  } catch {
    return { primary: ["Home", "About", "Login", "Register"], user: ["Dashboard", "Profile", "Logout"] };
  }
}

export async function updateSiteNavigationAction(formData: FormData): Promise<void> {
  try {
    await requireSiteAdmin();
    const primary = String((formData.get("primary") as string | null) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const user = String((formData.get("user") as string | null) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const values = navigationSchema.safeParse({ primary, user });
    if (!values.success) {
      return;
    }
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("site_navigation")
      .upsert({ id: "site", primary_items: values.data.primary, user_items: values.data.user }, { onConflict: "id" });
    if (error) {
      return;
    }
    revalidatePath("/admin/site-settings/site-setup/navigation");
  } catch {
    return;
  }
}

const bulkEmailsSchema = z.object({
  permissions: z.array(z.object({ id: z.string().trim(), allow: z.boolean() })),
});

export type BulkEmailPermissions = z.infer<typeof bulkEmailsSchema>;

export async function getBulkEmailPermissions(): Promise<BulkEmailPermissions> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("site_bulk_emails")
      .select("permissions")
      .eq("id", "site")
      .single();
    if (error) {
      return { permissions: [] };
    }
    const perms = Array.isArray((data as { permissions?: unknown }).permissions)
      ? ((data as { permissions: { id: string; allow: boolean }[] }).permissions)
      : [];
    const parsed = bulkEmailsSchema.safeParse({ permissions: perms });
    if (!parsed.success) {
      return { permissions: [] };
    }
    return parsed.data;
  } catch {
    return { permissions: [] };
  }
}

export async function updateBulkEmailPermissionsAction(formData: FormData): Promise<void> {
  try {
    await requireSiteAdmin();
    const ids = formData.getAll("journal_id").map((x) => String(x));
    const allows = new Set(formData.getAll("allow_journal").map((x) => String(x)));
    const permissions = ids.map((id) => ({ id, allow: allows.has(id) }));
    const values = bulkEmailsSchema.safeParse({ permissions });
    if (!values.success) {
      return;
    }
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("site_bulk_emails")
      .upsert({ id: "site", permissions: values.data.permissions }, { onConflict: "id" });
    if (error) {
      return;
    }
    revalidatePath("/admin/site-settings/site-setup/bulk-emails");
  } catch {
    return;
  }
}

export async function getEnabledJournals(): Promise<Array<{ id: string; name: string }>> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("journals")
      .select("id,title,path,is_public")
      .eq("is_public", true)
      .order("created_at", { ascending: true });

    if (error || !data) {
      return [];
    }

    return data.map((j: any) => ({
      id: String(j.id),
      name: String(j.title || j.path || j.id),
    }));
  } catch {
    return [];
  }
}

export async function updateEmailTemplateAction(formData: FormData): Promise<{ success: boolean; message?: string }> {
  try {
    await requireSiteAdmin();
    const templateId = (formData.get("template_id") as string | null) ?? "";
    const templateName = (formData.get("template_name") as string | null) ?? "";
    const subject = (formData.get("subject") as string | null) ?? "";
    const body = (formData.get("body") as string | null) ?? "";
    const description = (formData.get("description") as string | null) ?? "";
    const isActive = (formData.get("is_active") as string | null) === "on" || (formData.get("is_active") as string | null) === "true";

    if (!templateId || !templateName || !subject || !body) {
      return { success: false, message: "Data template tidak lengkap" };
    }

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("email_templates")
      .upsert(
        {
          id: templateId,
          template_name: templateName,
          subject,
          body,
          description: description || null,
          is_active: isActive,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      return { success: false, message: "Gagal menyimpan template email" };
    }

    revalidatePath("/admin/site-settings/bulk-emails");
    return { success: true };
  } catch (error) {
    return { success: false, message: "Terjadi kesalahan saat menyimpan template" };
  }
}

export async function installPluginAction(pluginId: string): Promise<{ success: boolean; message?: string }> {
  try {
    await requireSiteAdmin();
    // Implementation placeholder
    return { success: true, message: "Plugin installed (placeholder)" };
  } catch {
    return { success: false, message: "Failed to install plugin" };
  }
}

export async function uninstallPluginAction(pluginId: string): Promise<{ success: boolean; message?: string }> {
  try {
    await requireSiteAdmin();
    // Implementation placeholder
    return { success: true, message: "Plugin uninstalled (placeholder)" };
  } catch {
    return { success: false, message: "Failed to uninstall plugin" };
  }
}