# Section 4: Repair links, fragments, and encoding — Progress

**Started:** 2026-12-26
**Branch:** TBD

## Sub-tasks

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Address 396 broken internal links/missing files across 157 pages | In progress | Analyzing broken links |
| 2 | Validate internal page/media/fragment targets | Pending | Depends on anchor convention decision |
| 3 | Keep `.md` links stable (renderer responsibility) | N/A | Belongs to renderer |
| 4 | Fix encoding artifacts (mojibake) | Pending | e.g. `FranÃ]oise de Vignolles` |
| 5 | Preserve escaped OCR text | Pending | Don't interpret as HTML |

## Findings

### Broken links analysis

Parsed from CONVERSION-REVIEW.md:
- **~390 broken links** total (review says 396 — slight discrepancy, possibly parsing differences)
- **~388 missing pages** (HTML pages never exported from Wikispaces)
- **2 missing files** (images not in `files/`):
  - `Dora Broadbent nee Nicholson with her son Theo at Woodhall Cottage in Shimla India, ~1887.jpg` (in `Dora Nicholson (1844-1897).md:19`)
  - `mdbarton.jpg` (in `Living connections.md:32`)

### Potential matches for missing pages

Found 33 potential matches where missing page names might correspond to existing pages. These need human review to distinguish true matches from different people with the same name.

**Clear matches** (same person, different date format or capitalization):
- `Isabel Mary Young (b.1870)` → `Isabel Mary Young (1870-1929)`
- `Margaret Susan Monro (b.1898)` → `Margaret Susan Monro (1898-1987)`
- `Catherine Wigram (d.1860)` → `Catherine Wigram (1831-1860)`
- `Ellinor Josephina Barton (b.1857)` → `Ellinor Josephina Barton (1857-1940)`
- `Col. Theodore Broadbent (b.1881)` → `Col. Theodore Broadbent (1881-1952)`
- `Mary Emily Cane (b.1866)` → `Mary Emily Cane (1866-1940)`
- `Helen Isabel Cane (b.1871)` → `Helen Isabel Cane (1871-1953)`
- `Lt. Col. Ted Barton (b.1897)` → `Lt. Col. Ted Barton (1897-1971)`
- `Edith Frances Cane (b.1869)` → `Edith Frances Cane (1869-1946)`
- `Living Connections` → `Living connections` (capitalization)
- `royal ancestry` → `Royal ancestry` (capitalization)
- `Archibald Vere Monro` → `Archibald Vere Monro (1867-1944)` (missing dates)

**Potential false positives** (same name, different people):
- `Jean Boileau (1721-1722)` vs `Jean Boileau (d.1618)`
- `John Broadbent (1758-1837)` vs `John Broadbent (1796-1880)`
- `William Barton (1834-1856)` vs `William Barton (1785-1846)`
- `Simeon Boileau (1745-1746)` vs `Simeon Boileau (1717-1767)`
- `John Barton (b.1676)` vs `John Barton (d.1720)`
- `Elizabeth Barton (1862-1870)` vs `Elizabeth Barton (1822-1909)`

### Questions

1. For the ~388 missing pages: should we leave them as broken links (document as exceptions), remove the links (keep text), or attempt to create placeholder pages?
2. For the 33 potential matches: which ones are true matches that should be fixed vs different people that should remain broken?
3. For the 2 missing files: should we try to find these images elsewhere, or document as exceptions?

## Next steps

- Awaiting user guidance on how to handle missing pages and potential matches
