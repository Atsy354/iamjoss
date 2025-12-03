import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import ArticleViewClient from './article-view-client'

interface PageProps {
    params: {
        journalPath: string
        articleId: string
    }
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const supabase = await createSupabaseServerClient()

    const { data: article } = await supabase
        .from('publications')
        .select(`
      id,
      publication_settings!inner(setting_name, setting_value, locale)
    `)
        .eq('id', params.articleId)
        .eq('status', 3) // PUBLISHED
        .single()

    if (!article) {
        return {
            title: 'Article Not Found'
        }
    }

    // Extract title from settings
    const titleSetting = article.publication_settings.find(
        (s: any) => s.setting_name === 'title' && s.locale === 'en_US'
    )
    const abstractSetting = article.publication_settings.find(
        (s: any) => s.setting_name === 'abstract' && s.locale === 'en_US'
    )

    return {
        title: titleSetting?.setting_value || 'Article',
        description: abstractSetting?.setting_value?.substring(0, 160) || 'Published article',
    }
}

export default async function ArticleViewPage({ params }: PageProps) {
    const supabase = await createSupabaseServerClient()

    // Fetch article with all related data
    const { data: article, error } = await supabase
        .from('publications')
        .select(`
      id,
      date_published,
      version,
      status,
      submission:submissions!inner(
        id,
        context_id,
        date_submitted,
        journals!inner(
          id,
          path,
          journal_settings(setting_name, setting_value, locale)
        )
      ),
      publication_settings(setting_name, setting_value, locale),
      authors(
        id,
        seq,
        first_name,
        middle_name,
        last_name,
        email,
        affiliation,
        country,
        author_settings(setting_name, setting_value, locale)
      ),
      publication_galleys(
        id,
        label,
        locale,
        seq,
        publication_galley_settings(setting_name, setting_value, locale)
      )
    `)
        .eq('id', params.articleId)
        .eq('status', 3) // PUBLISHED status
        .eq('submission.journals.path', params.journalPath)
        .single()

    if (error || !article) {
        notFound()
    }

    // Get issue information if available
    const { data: publicationIssue } = await supabase
        .from('publication_settings')
        .select('setting_value')
        .eq('publication_id', article.id)
        .eq('setting_name', 'issueId')
        .single()

    let issue = null
    if (publicationIssue?.setting_value) {
        const { data: issueData } = await supabase
            .from('issues')
            .select(`
        id,
        volume,
        number,
        year,
        published,
        issue_settings(setting_name, setting_value, locale)
      `)
            .eq('id', publicationIssue.setting_value)
            .single()

        issue = issueData
    }

    return <ArticleViewClient article={article} issue={issue} />
}
