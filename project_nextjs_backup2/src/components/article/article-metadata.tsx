interface ArticleMetadataProps {
    title: string
    content: string
}

export default function ArticleMetadata({ title, content }: ArticleMetadataProps) {
    if (!content) return null

    return (
        <div className="mt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">{title}</h2>
            <div
                className="prose prose-gray max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: content }}
            />
        </div>
    )
}
