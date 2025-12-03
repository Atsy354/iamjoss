'use client'

import { useEffect, useState } from 'react'
import { Eye, Download } from 'lucide-react'

interface ArticleMetricsProps {
    articleId: string
}

interface Metrics {
    views: number
    downloads: number
}

export default function ArticleMetrics({ articleId }: ArticleMetricsProps) {
    const [metrics, setMetrics] = useState<Metrics>({ views: 0, downloads: 0 })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchMetrics()
    }, [articleId])

    async function fetchMetrics() {
        try {
            const response = await fetch(`/api/public/articles/${articleId}/metrics`)
            if (response.ok) {
                const data = await response.json()
                setMetrics(data)
            }
        } catch (error) {
            console.error('Failed to fetch metrics:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">Article Metrics</h2>
                <p className="text-sm text-gray-500">Loading...</p>
            </div>
        )
    }

    return (
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Article Metrics</h2>
            <div className="flex gap-6">
                <div className="flex items-center gap-2">
                    <Eye className="w-5 h-5 text-gray-600" />
                    <div>
                        <div className="text-2xl font-bold text-gray-900">{metrics.views}</div>
                        <div className="text-sm text-gray-600">Views</div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Download className="w-5 h-5 text-gray-600" />
                    <div>
                        <div className="text-2xl font-bold text-gray-900">{metrics.downloads}</div>
                        <div className="text-sm text-gray-600">Downloads</div>
                    </div>
                </div>
            </div>
        </div>
    )
}
