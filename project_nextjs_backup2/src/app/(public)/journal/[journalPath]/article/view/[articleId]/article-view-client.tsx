'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Calendar, Users, Tag, Eye, Download } from 'lucide-react'
import ArticleMetadata from '@/components/article/article-metadata'
import ArticleAuthors from '@/components/article/article-authors'
import ArticleMetrics from '@/components/article/article-metrics'

interface ArticleViewClientProps {
    article: any
    issue: any
}

export default function ArticleViewClient({ article, issue }: ArticleViewClientProps) {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        // Increment view count
        incrementViewCount(article.id)
    }, [article.id])

    if (!mounted) return null

    // Extract settings from array
    const getSettingValue = (settings: any[], name: string, locale = 'en_US') => {
        const setting = settings?.find(
            (s) => s.setting_name === name && s.locale === locale
        )
        return setting?.setting_value || ''
    }

    const title = getSettingValue(article.publication_settings, 'title')
    const abstract = getSettingValue(article.publication_settings, 'abstract')
    const keywords = getSettingValue(article.publication_settings, 'keywords')
    const doi = getSettingValue(article.publication_settings, 'pub-id::doi')

    const journalName = getSettingValue(
        article.submission.journals.journal_settings,
        'name'
    )

    // Sort authors by sequence
    const sortedAuthors = article.authors?.sort((a: any, b: any) => a.seq - b.seq) || []

    // Format publication date
    const publicationDate = article.date_published
        ? new Date(article.date_published).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        })
        : 'Not published'

    // Issue info
    const issueInfo = issue
        ? `Vol ${issue.volume}, No ${issue.number} (${issue.year})`
        : null

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b">
                <div className="max-w-6xl mx-auto px-4 py-4">
                    <Link
                        href={`/journal/${article.submission.journals.path}`}
                        className="text-lg font-semibold text-gray-900 hover:text-blue-600"
                    >
                        {journalName}
                    </Link>
                </div>
            </header>

            {/* Breadcrumb */}
            <div className="bg-white border-b">
                <div className="max-w-6xl mx-auto px-4 py-2">
                    <nav className="flex items-center space-x-2 text-sm text-gray-600">
                        <Link href={`/journal/${article.submission.journals.path}`} className="hover:text-blue-600">
                            Home
                        </Link>
                        <span>/</span>
                        {issue && (
                            <>
                                <Link href={`/journal/${article.submission.journals.path}/issues`} className="hover:text-blue-600">
                                    Archives
                                </Link>
                                <span>/</span>
                                <span>{issueInfo}</span>
                                <span>/</span>
                            </>
                        )}
                        <span className="text-gray-900">Article</span>
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-4 py-8">
                <article className="bg-white rounded-lg shadow-sm p-8">
                    {/* Article Title */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">
                        {title}
                    </h1>

                    {/* DOI */}
                    {doi && (
                        <div className="mb-4">
                            <span className="text-sm font-medium text-gray-700">DOI: </span>
                            <a
                                href={`https://doi.org/${doi}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:underline"
                            >
                                {doi}
                            </a>
                        </div>
                    )}

                    {/* Authors */}
                    <ArticleAuthors authors={sortedAuthors} />

                    {/* Publication Info */}
                    <div className="flex flex-wrap items-center gap-4 mt-6 mb-6 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>Published: {publicationDate}</span>
                        </div>
                        {issueInfo && (
                            <div className="flex items-center gap-1">
                                <Tag className="w-4 h-4" />
                                <span>{issueInfo}</span>
                            </div>
                        )}
                    </div>

                    {/* Download Buttons - Placeholder for now */}
                    <div className="flex gap-3 mb-8 pb-8 border-b">
                        {article.publication_galleys?.map((galley: any) => (
                            <button
                                key={galley.id}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                onClick={() => alert('Download akan aktif setelah File Storage Integration selesai')}
                            >
                                <Download className="w-4 h-4" />
                                Download {galley.label}
                            </button>
                        ))}
                        {(!article.publication_galleys || article.publication_galleys.length === 0) && (
                            <p className="text-sm text-gray-500 italic">No downloadable files available</p>
                        )}
                    </div>

                    {/* Abstract */}
                    <ArticleMetadata title="Abstract" content={abstract} />

                    {/* Keywords */}
                    {keywords && (
                        <div className="mt-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-2">Keywords</h2>
                            <div className="flex flex-wrap gap-2">
                                {keywords.split(/[;,]/).map((keyword: string, idx: number) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                                    >
                                        {keyword.trim()}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* How to Cite */}
                    <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                        <h2 className="text-lg font-semibold text-gray-900 mb-2">How to Cite</h2>
                        <p className="text-sm text-gray-700">
                            {sortedAuthors.map((author: any, idx: number) => (
                                <span key={author.id}>
                                    {author.last_name}, {author.first_name[0]}.
                                    {idx < sortedAuthors.length - 1 ? '; ' : ' '}
                                </span>
                            ))}
                            ({article.date_published ? new Date(article.date_published).getFullYear() : 'n.d.'}).{' '}
                            {title}. <em>{journalName}</em>
                            {issueInfo && `, ${issueInfo}`}.
                            {doi && ` https://doi.org/${doi}`}
                        </p>
                    </div>

                    {/* Article Metrics */}
                    <ArticleMetrics articleId={article.id} />
                </article>
            </main>
        </div>
    )
}

// Function to increment view count
async function incrementViewCount(articleId: string) {
    try {
        await fetch(`/api/public/articles/${articleId}/metrics`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'view' }),
        })
    } catch (error) {
        console.error('Failed to increment view count:', error)
    }
}
