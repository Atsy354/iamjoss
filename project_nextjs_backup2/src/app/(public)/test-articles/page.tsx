import { createSupabaseServerClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function ArticleListTestPage() {
    const supabase = await createSupabaseServerClient()

    // Get all published articles
    const { data: articles } = await supabase
        .from('publications')
        .select(`
      id,
      date_published,
      submission:submissions!inner(
        id,
        journals!inner(
          path,
          journal_settings(setting_name, setting_value)
        )
      ),
      publication_settings(setting_name, setting_value, locale)
    `)
        .eq('status', 3) // PUBLISHED
        .order('date_published', { ascending: false })
        .limit(20)

    const articlesWithDetails = articles?.map(article => {
        const title = article.publication_settings.find(
            s => s.setting_name === 'title' && s.locale === 'en_US'
        )?.setting_value || 'Untitled'

        const journalPath = article.submission.journals.path
        const journalName = article.submission.journals.journal_settings.find(
            s => s.setting_name === 'name'
        )?.setting_value || journalPath

        return {
            id: article.id,
            title,
            journalPath,
            journalName,
            datePublished: article.date_published
        }
    })

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold mb-2">📚 Published Articles</h1>
                <p className="text-gray-600 mb-8">Click any article to view</p>

                {!articlesWithDetails || articlesWithDetails.length === 0 ? (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                        <p className="text-yellow-800 font-medium">⚠️ No published articles found</p>
                        <p className="text-sm text-yellow-700 mt-2">
                            Please publish an article first via Manager/Editor dashboard:
                        </p>
                        <ol className="text-sm text-yellow-700 mt-2 ml-4 list-decimal">
                            <li>Login as Manager/Editor</li>
                            <li>Go to Submissions</li>
                            <li>Select a submission</li>
                            <li>Complete review process</li>
                            <li>Send to Production and Publish</li>
                        </ol>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {articlesWithDetails.map(article => (
                            <Link
                                key={article.id}
                                href={`/journal/${article.journalPath}/article/view/${article.id}`}
                                className="block bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 border border-gray-200"
                            >
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                    {article.title}
                                </h2>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <span className="font-medium text-blue-600">{article.journalName}</span>
                                    <span>•</span>
                                    <span>
                                        {article.datePublished
                                            ? new Date(article.datePublished).toLocaleDateString()
                                            : 'Not published yet'}
                                    </span>
                                </div>
                                <div className="mt-3 text-sm text-blue-600 hover:text-blue-800">
                                    View Article →
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                        💡 <strong>Tip:</strong> URL format is <code className="bg-white px-2 py-1 rounded">/journal/[journal-path]/article/view/[article-id]</code>
                    </p>
                </div>
            </div>
        </div>
    )
}
