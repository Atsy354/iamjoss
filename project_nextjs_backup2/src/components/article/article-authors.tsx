import { Users } from 'lucide-react'

interface Author {
    id: string
    first_name: string
    middle_name?: string
    last_name: string
    email: string
    affiliation?: string
    country?: string
    seq: number
}

interface ArticleAuthorsProps {
    authors: Author[]
}

export default function ArticleAuthors({ authors }: ArticleAuthorsProps) {
    if (!authors || authors.length === 0) {
        return null
    }

    // Group authors by affiliation for superscript numbers
    const affiliations = new Map<string, number>()
    let affiliationIndex = 1

    authors.forEach((author) => {
        if (author.affiliation && !affiliations.has(author.affiliation)) {
            affiliations.set(author.affiliation, affiliationIndex++)
        }
    })

    return (
        <div className="border-b pb-6 mb-6">
            <div className="flex items-start gap-2 mb-4">
                <Users className="w-5 h-5 text-gray-600 mt-1 flex-shrink-0" />
                <div className="flex-1">
                    <div className="text-lg text-gray-900 leading-relaxed">
                        {authors.map((author, index) => (
                            <span key={author.id}>
                                <span className="font-medium">
                                    {author.first_name} {author.middle_name && `${author.middle_name} `}
                                    {author.last_name}
                                </span>
                                {author.affiliation && (
                                    <sup className="text-blue-600 ml-0.5">
                                        {affiliations.get(author.affiliation)}
                                    </sup>
                                )}
                                {index < authors.length - 1 && (
                                    <span className="text-gray-600">, </span>
                                )}
                            </span>
                        ))}
                    </div>

                    {/* Affiliations */}
                    {affiliations.size > 0 && (
                        <div className="mt-3 space-y-1">
                            {Array.from(affiliations.entries()).map(([affiliation, number]) => (
                                <div key={number} className="text-sm text-gray-600">
                                    <sup className="text-blue-600 mr-1">{number}</sup>
                                    {affiliation}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
