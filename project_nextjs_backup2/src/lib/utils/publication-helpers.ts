/**
 * Helper function to extract setting value from settings array
 */
export function getSettingValue(
    settings: Array<{ setting_name: string; setting_value: string; locale?: string }> | undefined,
    name: string,
    locale = 'en_US'
): string {
    if (!settings) return ''

    const setting = settings.find(
        (s) => s.setting_name === name && (!s.locale || s.locale === locale)
    )

    return setting?.setting_value || ''
}

/**
 * Helper function to get all localized settings for a given name
 */
export function getLocalizedSettings(
    settings: Array<{ setting_name: string; setting_value: string; locale?: string }> | undefined,
    name: string
): Record<string, string> {
    if (!settings) return {}

    const result: Record<string, string> = {}

    settings
        .filter((s) => s.setting_name === name)
        .forEach((s) => {
            if (s.locale) {
                result[s.locale] = s.setting_value
            }
        })

    return result
}

/**
 * Format author name for display
 */
export function formatAuthorName(author: {
    first_name: string
    middle_name?: string | null
    last_name: string
    suffix?: string | null
}): string {
    const parts = [
        author.first_name,
        author.middle_name,
        author.last_name,
        author.suffix,
    ].filter(Boolean)

    return parts.join(' ')
}

/**
 * Format author name for citation (Last, F. M.)
 */
export function formatAuthorCitation(author: {
    first_name: string
    middle_name?: string | null
    last_name: string
}): string {
    const initials = [
        author.first_name[0],
        author.middle_name?.[0],
    ].filter(Boolean).join('. ')

    return `${author.last_name}, ${initials}.`
}
