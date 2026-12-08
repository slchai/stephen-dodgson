# Catalogue migration reconciliation

Prepared from the three supplied WordPress XML exports. This is a read-only inventory; nothing has been imported or changed on the live site.

## Source files

- `stephendodgson.wordpress.2026-12-08 (2).xml`: 496 standard posts (493 published, 3 drafts), including 367 catalogue category assignments and 98 news category assignments. These category assignment counts are not necessarily mutually exclusive.
- `advanced-custom-field-export.xml`: one legacy ACF field group, “Catalogue,” defining work title, catalogue number, instrumentation, year, preview address, download and print purchase fields, external purchase link, audio clip, length, publisher and score preview.
- `stephendodgson.wordpress.2026-12-08 (3).xml`: 886 attachment records, with 842 unique URLs. The XML references files on the live uploads path; it does not bundle the file bytes.

## Attachment inventory

| Extension | Records |
|---|---:|
| PDF | 310 |
| JPEG/JPG | 462 |
| PNG | 103 |
| GIF | 6 |
| MP3/WAV | 3 |
| HTML/PHP | 2 |

There are 44 repeated attachment URLs. Most repeated URLs are images associated with posts or event content. Staging migration should preserve relationships and avoid importing the same underlying file repeatedly unless distinct WordPress media records are intentionally required.

## Score preview reconciliation

The posts export contains 264 non-empty `score_preview` values referring to 261 unique IDs. 256 references match attachment IDs in the attachment export. Eight do not:

| Composition | Referenced attachment ID | Result |
|---|---:|---|
| Essay No. 3 (1982) | 2803 | No matching attachment record found |
| Piano Sonata No. 4 (1988) | 4388 | No matching attachment record found |
| Five Occasional Pieces (1982), Violin & Piano | 2827 | No matching attachment record found |
| Sonata in A (1963), Viola & Piano | 2293 | No matching attachment record found |
| String Quintet (1986), Quartet & Cello | 2991 | No matching attachment record found |
| Tideways; Four Poems of Ezra Pound (1950) | 3071 | No matching attachment record found |
| Magnificat and Nunc Dimittis (1985), SATB | 2859 | No matching attachment record found |
| Home-Bred Pictures (2001), Solo Harp (John Clare) | 2838 | No matching attachment record found |

No attachment title candidate was found for these items in the attachment export. Confirm whether the media records were deleted, omitted, or whether the ACF IDs are stale; do not silently clear these score references.

## Migration handling recommendations

1. Use the posts export for catalogue and news post content; preserve drafts as drafts in staging.
2. Map existing category terms to the same catalogue headings and nested groupings shown on the current site. Keep a source-term-to-new-term mapping because the export’s labels include inconsistent capitalization, ampersand encoding and alternate spellings.
3. Map ACF metadata to structured Composition fields while retaining original text for dates, instrumentation and duration. Current export has uneven completion; missing values should remain blank and be listed for review.
4. Match attachment references by WordPress attachment ID first, then URL. Preserve the source URL and media ID in a migration audit field. Copy the files from the uploads directory to staging; the XML alone is not a media backup.
5. Review the 8 unmatched score references and 44 duplicate URL cases. Confirm rights (the user has confirmed reuse rights) and choose whether duplicate attachment records should resolve to one media item or retain separate records.
6. Run a staging sample with a few representative catalogue works and news posts, verify score/image links and category archive behavior, then proceed to the full import after review.

## Remaining source dependencies

- Copy of the WordPress uploads directory or an equivalent media archive so staging has the actual files.
- Manual confirmation of the eight unmatched score references and desired handling of repeated attachment URLs.
- Editorial review of blank/inconsistent catalogue metadata and the three news drafts.
