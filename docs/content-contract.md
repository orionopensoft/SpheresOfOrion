# Content export v1

## Running the pipeline

Use Node 24, npm and Git with sibling checkouts named `SpheresOfOrion` and `LoreOfOrion`. Run commands in `SpheresOfOrion/spheres-of-orion/`. Install locked dependencies with `npm ci`. Git must be on PATH or specified by the absolute executable path in `GIT_EXE`. With GitHub Desktop on Windows, a PowerShell session can use the following command.

```powershell
$env:GIT_EXE = (Get-ChildItem "$env:LOCALAPPDATA\GitHubDesktop\app-*\resources\app\git\cmd\git.exe" | Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName
```

- `npm run dev` reads local Markdown, including uncommitted files and Notes, into memory at startup. Restart after lore edits. Keep this server private.
- `npm test` runs Node tests against synthetic cases and the [reviewed commit](content-discovery.md). The commit must exist locally.
- `npm run build` reads Git objects directly at the reviewed commit pinned in `lore-revision.txt`. To reproduce a hosted build, set `LORE_REVISION` to another approved full lowercase 40-character SHA. No checkout, fetch or automatic branch update occurs during the build.
- `npm run build:pages` builds and verifies the [GitHub Pages artifact](release.md). It checks the output against LORE_REVISION when set, otherwise the local fallback pin. Hosted builds resolve LoreOfOrion main once before checkout.
- `npm run preview` serves the last successful build. Verify the revision before relying on it. A missing repository, inaccessible Git object or invalid export stops the build.

## Output

Vite serves `content/manifest.json` under the application base and writes it to `dist/content/` during builds. The manifest contains `version` (1), `source` and an ordered `navigation` array. Source includes the Git `revision`, `mode` (local or pinned) and `modified`. Local modification status reflects Git-visible changes outside Obsidian settings and root GitHub metadata. Git does not track empty directories or report ignored files. Only pinned builds are reproducible.

Each navigation entry has an `id`, nullable `parentId`, display `title`, nullable numeric `order` and one or both of these fields.

- `folder` contains repository-relative `path` and ordered `children`, including an empty array for empty folders.
- `document` contains repository-relative `path` and `status`. An `available` document has a `file` relative to the manifest URL returning JSON with matching `id` and sanitized `html`. An `empty` document is zero bytes and has no file.

Match folders and documents only by identical stems including ordering prefixes. Keep their paths distinct. Render titles as text. IDs join lowercase, hyphenated title segments with slashes. Numeric reordering alone preserves IDs. Moves and title changes can break bookmarks. There are no redirects. Ambiguous IDs fail export.

## Input limits

Follow the [publication rules](requirements.md). Git administration files are outside the source tree. Symlinks and submodules are unsupported. Only Markdown files produce documents. Invalid UTF-8, whitespace-only documents and snapshots without readable Markdown fail validation.

Raw HTML is escaped. Only absolute HTTP(S) Markdown links are supported. The parser leaves disallowed schemes inert. Recognized image and relative link tokens fail export until reference handling is defined. No assets are copied. Obsidian wiki syntax has no special handling.
