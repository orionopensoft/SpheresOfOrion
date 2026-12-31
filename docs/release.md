# GitHub Pages release guide

The expected project URL is `https://orionopensoft.github.io/SpheresOfOrion/`. The site was live before the automatic update workflow was introduced. The [workflow](../.github/workflows/pages.yml) builds the Vite application for the case-sensitive path `/SpheresOfOrion/` and uploads only `spheres-of-orion/dist/` from the application checkout.

## Local verification

Follow the [checkout and Git prerequisites](content-contract.md). Use Node 24 and run these commands from `spheres-of-orion/` with `LORE_REVISION` unset.

```sh
npm ci
npm test
npm run build:pages
npm run preview -- --base=/SpheresOfOrion/
```

Check the directory, Notes and an empty document. Open `?document=the-spheres-of-orion/propiti/votdare` under the preview base, reload and test Back and Forward. Verify that `content/manifest.json` identifies the intended revision. Repeat the [acceptance checks](phase-5-acceptance.md) for affected features.

## Automation and first publication

1. After authorization to push the reviewed changes, ensure the workflow is on the default branch. Pull requests targeting `main` and pushes to `main` run checks only. A push to LoreOfOrion main requests publication through workflow dispatch.
2. In the application repository, verify Actions is enabled and permits the pinned GitHub actions. Select **Settings → Pages → Build and deployment → Source → GitHub Actions**. Restrict the `github-pages` environment to `main`. Review any required approvals. See [GitHub's Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
3. Confirm a successful hosted build for the reviewed application commit. A manual run with **Publish** unchecked also performs verification only. Check both the application SHA and the resolved lore SHA in the run summary before release.
4. With explicit publication authorization, select **Actions → Verify and publish Pages → Run workflow**, select `main` and check **Publish main with the latest LoreOfOrion main revision**. This run rebuilds and verifies before upload. Only an explicit publish dispatch on `main` enables deployment. Avoid overlapping release runs.
5. Follow the deployment URL in the workflow, repeat the preview checks on the hosted site and record the run URL, application commit, manifest revision and outcome. If a custom domain or repository name changes the base path, update the build script, verifier and preview instructions together before publishing.

The build job checks out the public repositories side by side without persisting Git credentials. It uses read-only repository access. The deployment job receives Pages write and OIDC token permissions and does not run project code. The receiving workflow requires no personal token. The sender uses the scoped secret below. Keep private drafts out of the published tree, including Notes.

## Updating content and recovery

Every push to LoreOfOrion main runs the [notification workflow](https://github.com/orionopensoft/LoreOfOrion/actions/workflows/publish.yml). It runs without a checkout and requests the Pages workflow on SpheresOfOrion main with publication enabled. The sender requires a LoreOfOrion Actions repository secret named SPHERES_ACTIONS_TOKEN. Use a fine-grained token limited to SpheresOfOrion with Actions read and write. Renew it before expiry. Keep the value out of source files and logs.

Each publishing run resolves the latest public main SHA once and checks out that exact commit. Runs serialize and rapid pushes can be combined. Check the receiving workflow for deployment success. The sender only confirms dispatch. The local pin and historical inventory fixture remain independent of hosted publication. All included Markdown, including Notes, is public. Root .github and Obsidian settings are excluded.

If dispatch fails, check the secret, token expiry and repository permissions, then rerun the notification. If a build fails, the prior site stays available. Fix or revert the affected change through the usual reviewed process and push to lore main to republish. For an application rollback restore the last verified application in a reviewed change and dispatch publication on main. Verify the live manifest after each recovery.

## Readiness record

Local checks passed with a clean install from the npm cache, 11 Node tests, the Pages artifact verifier and a headless Edge preview under the target path. The verifier checks entry assets, source provenance, document IDs, HTML presence, unexpected content files, hidden entries and symbolic links. The YAML parsed successfully and all four action commit references resolved on GitHub. Verify the live manifest revision against the receiving run summary after deployment.
