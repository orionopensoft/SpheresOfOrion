# Initial release requirements

The first release is a public, read-only lore browser. Use Vite, vanilla JavaScript and Bootstrap 5's built-in dark mode throughout the application. The [discovery inventory](content-discovery.md) describes the reviewed source. These requirements govern future revisions too.

## Publication and navigation

- Include every folder in the LoreOfOrion source tree at every depth, including `Notes/`, unnumbered folders, newly added folders and empty folders visible to the source reader. Exclude directories named `.obsidian` and the root `.github/` directory, including their descendants.
- Treat Markdown under included folders and at the repository root as public reading material. Authors should keep private drafts outside this tree. A new folder needs no application configuration.
- Show the generated category directory on the landing page. Sort numbered siblings numerically and omit the ordering prefix from display titles. Preserve unnumbered names.
- When a document and folder share a stem, provide separate open and expand actions on one navigation entry. Keep each source identity distinct.
- Keep empty documents visible with an unavailable indicator. Distinguish them from empty folders, missing documents, invalid content and retrieval failures.

## Reading and acceptance

Preserve wording, heading levels, formatting, lists, separators and tables. Support bookmarkable document URLs, refresh, browser history, breadcrumbs, responsive layouts and keyboard navigation. Aim for WCAG 2.2 AA. Defer search and custom styling.

At the [reviewed revision](content-discovery.md), verify five top-level categories, six included folders in total, eleven readable documents including the Notes document, and nine visible empty documents. Verify that no Obsidian settings reach the navigation or generated output. Test new, nested, unnumbered and empty folders with synthetic fixtures. Confirm that unsafe Markdown cannot execute, the published revision is identifiable and the production build passes.
