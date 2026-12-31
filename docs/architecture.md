# Initial architecture

This design guides implementation. The application at discovery was a Vite starter with Bootstrap CSS and a counter.

## Build-time content pipeline

1. Read the sibling LoreOfOrion checkout during development and a pinned Git revision for release. Record source revision and local modifications. Read the repository tree so Git administration data stays outside the content input.
2. Apply the [publication rule](requirements.md) recursively before processing files. Discover folders independently of Markdown files. Git does not track empty directories, so a folder must be represented in the selected revision to appear in a release.
3. Derive titles and numeric ordering from names. Proposed tie-breaker: place unnumbered siblings after numbered ones and sort ties by name. Key nodes by source-relative path and node type. Validate unique URL identifiers and detect collisions before export. Decide how to handle renames before promising permanent links.
4. Parse table-capable Markdown, disable raw HTML, validate links and asset paths, and sanitize output. Evaluate `markdown-it` and `sanitize-html` before installation. Never copy the entire checkout into public output.
5. Emit a versioned navigation manifest and separate documents. Reject incomplete retrieval, unsafe output or invalid references with actionable diagnostics. Zero-byte documents are valid inventory entries. Keep credentials and local paths out of public artifacts.

This design supports static hosting and reproducible releases without browser requests to GitHub. Runtime retrieval could shorten update delays but would add reader-facing network and rate-limit failures. Content changes appear on the next approved rebuild.

## Browser contracts

The content service exposes `getNavigation()`, `listDocuments()`, `getDocument(id)`, `getBreadcrumbs(id)` and `getSourceRevision()`. Return node identity, type, title, order, parent and availability independently of transport. Distinguish loading, available, empty, missing, invalid and unavailable states.

Use a base-relative query parameter such as `?document=story-of-the-spheres/founding-of-lomissum` for selection and reserve fragments for headings. Ignore superseded requests. Render the directory, navigation, breadcrumbs and reader with Bootstrap. Verify direct loads and browser history under the deployment subpath. GitHub Pages is the initial hosting candidate.
