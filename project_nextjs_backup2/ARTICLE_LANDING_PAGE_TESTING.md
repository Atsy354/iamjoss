# Article Landing Page - Testing Guide

## Files Created

### Core Components
1. ✅ `src/app/(public)/journal/[journalPath]/article/view/[articleId]/page.tsx`
   - Server component untuk fetch article data
   - SEO metadata generation

2. ✅ `src/app/(public)/journal/[journalPath]/article/view/[articleId]/article-view-client.tsx`
   - Client component untuk display article
   - View count tracking
   - Full article layout

3. ✅ `src/components/article/article-metadata.tsx`
   - Reusable metadata display component

4. ✅ `src/components/article/article-authors.tsx`
   - Author list dengan affiliations
   - Superscript numbering untuk affiliations

5. ✅ `src/components/article/article-metrics.tsx`
   - Views & downloads display
   - Real-time metrics fetching

6. ✅ `src/app/api/public/articles/[articleId]/metrics/route.ts`
   - API endpoint untuk metrics (GET & POST)

7. ✅ `src/lib/constants/publication.ts`
   - Publication status constants

8. ✅ `src/lib/utils/publication-helpers.ts`
   - Helper functions untuk settings & formatting

## How to Test

### 1. Prerequisites
Pastikan ada data artikel yang published di database:

```sql
-- Check published articles
SELECT 
  p.id,
  p.date_published,
  s.context_id,
  j.path as journal_path
FROM publications p
JOIN submissions s ON s.id = p.submission_id
JOIN journals j ON j.id = s.context_id
WHERE p.status = 3  -- PUBLISHED
LIMIT 5;
```

### 2. Access Article Page

URL format: `/journal/[journalPath]/article/view/[articleId]`

Example: `http://localhost:3000/journal/journal-demo/article/view/123e4567-e89b-12d3-a456-426614174000`

### 3. What to Verify

#### ✅ Article Metadata
- [ ] Title displays correctly
- [ ] DOI link works (if available)
- [ ] Publication date shows
- [ ] Issue info displays (if assigned to issue)

#### ✅ Authors Section
- [ ] All authors listed in correct order
- [ ] Affiliations shown with superscript numbers
- [ ] Affiliation list at bottom of authors section

#### ✅ Content Sections
- [ ] Abstract displays with HTML formatting
- [ ] Keywords shown as tags/pills
- [ ] "How to Cite" section formatted correctly

#### ✅ Metrics
- [ ] Article metrics section loads
- [ ] Views count increments on page view
- [ ] Downloads count displays (will be 0 for now)

#### ✅ Navigation
- [ ] Breadcrumb navigation works
- [ ] Journal name link goes to journal homepage
- [ ] Links don't break

#### ✅ Download Buttons
- [ ] Download buttons display if galleys exist
- [ ] Shows placeholder message if no galleys
- [ ] Alert shows (file storage not implemented yet)

### 4. Known Limitations (Akan diperbaiki di sprint berikutnya)

- ❌ Download buttons belum functional (perlu File Storage Integration)
- ❌ PDF viewer belum ada
- ❌ Citation export belum implemented
- ❌ Metrics masih mock data (perlu database table)

## Next Steps

1. **File Storage Integration** - Enable actual file downloads
2. **PDF Viewer** - Implement react-pdf viewer
3. **Citation Export** - RIS, BibTeX, EndNote format
4. **Real Metrics** - Create database table untuk tracking
5. **SEO Enhancement** - Add JSON-LD structured data

## Quick Fix Commands

Jika ada error TypeScript:

```bash
cd d:\iamjos291125\project_nextjs_backup2
npm run build
```

Jika ada missing dependencies:

```bash
npm install lucide-react
```

## Status

**Article Landing Page: ~70% Complete**

✅ Completed:
- Core article display
- Author management
- Metadata rendering
- Basic metrics
- SEO metadata

⏳ Pending:
- File downloads (needs Sprint 1)
- PDF viewer
- Citation export
- Real metrics tracking
