# Initial architecture

The [content export](content-contract.md) and Bootstrap application shell are implemented. Run `npm test` in `spheres-of-orion/` to check the exporter and browser manifest validation.

## Build-time content pipeline

1. Read the sibling LoreOfOrion checkout during development and a pinned Git revision for release. Record source revision and local modifications. Read the repository tree so Git administration data stays outside the content input.
2. Apply the [publication rule](requirements.md) recursively before processing files. Discover folders independently of Markdown files. Git does not track empty directories, so a folder must be represented in the selected revision to appear in a release.
3. Derive titles and numeric ordering from names. Place unnumbered siblings after numbered ones and sort ties by title. Preserve source-relative paths and node types. Reject URL collisions. Renaming or moving a document can change its URL.
4. Parse tables and Markdown with `markdown-it` and raw HTML disabled. Restrict links and sanitize output with `sanitize-html`. Both are build-only development dependencies. Never copy the entire checkout into public output.
5. Emit a versioned navigation manifest and separate documents. Reject incomplete retrieval, unsafe output or invalid references with actionable diagnostics. Zero-byte documents are valid inventory entries. Keep credentials and local paths out of public artifacts.

This design supports static hosting and reproducible releases without browser requests to GitHub. Runtime retrieval could shorten update delays but would add reader-facing network and rate-limit failures. Content changes appear on the next approved rebuild.

## Browser shell

`src/content.js` loads the directory and documents relative to the application base. `src/navigation.js` builds the responsive tree, breadcrumbs and directory from the manifest. A paired entry opens its document from the title and expands its children from the adjacent button. `src/main.js` handles selection, cancels stale requests and checks generated markup before displaying it.

## Reader contracts

The content service indexes the validated manifest by ID. It exposes `getNavigation()`, `listDocuments()`, `getDocument(id, signal)`, `getBreadcrumbs(id)` and `getSourceRevision()`. Breadcrumbs include the selected node and exclude the synthetic directory root. Unknown IDs return no breadcrumb chain. Empty documents return null without fetching a file. Only validated manifest paths are requested.

`src/router.js` resolves the `document` query parameter for both documents and folders. For example, `?document=story-of-the-spheres/founding-of-lomissum` opens a document and `?document=notes` opens a folder. Encoded slashes work too. Omitting the parameter opens the directory. Unknown, blank or repeated IDs show a recovery link. Expanding a branch leaves the URL unchanged.

Native links support copying and opening in new tabs. In-page navigation pushes a history entry when selection changes. Back, Forward, direct loads and refreshes resolve the URL against the same manifest. This works under the [GitHub Pages project path](release.md) without route rewrites. Test with `npm run build:pages` followed by `npm run preview -- --base=/SpheresOfOrion/`.
