# GitHub Pages release guide

The expected project URL is `https://orionopensoft.github.io/SpheresOfOrion/`. This is the planned address. No hosted release has been verified. The [workflow](../.github/workflows/pages.yml) builds the Vite application for the case-sensitive path `/SpheresOfOrion/` and uploads only `spheres-of-orion/dist/` from the application checkout.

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

1. After authorization to push the reviewed changes, ensure the workflow is on the default branch. Pull requests targeting `main` and pushes to `main` run checks only. A lore-only push has no effect on the site.
2. In the application repository, verify Actions is enabled and permits the pinned GitHub actions. Select **Settings → Pages → Build and deployment → Source → GitHub Actions**. Restrict the `github-pages` environment to `main`. Review any required approvals. See [GitHub's Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
3. Confirm a successful hosted build for the reviewed application commit. A manual run with **Publish** unchecked also performs verification only. Check both the application SHA and the [lore pin](../spheres-of-orion/lore-revision.txt) before release.
4. With explicit publication authorization, select **Actions → Verify and publish Pages → Run workflow**, select `main` and check **Publish the verified main build to GitHub Pages**. This run rebuilds and verifies before upload. Only this manual choice on `main` enables deployment. Avoid overlapping release runs.
5. Follow the deployment URL in the workflow, repeat the preview checks on the hosted site and record the run URL, application commit, manifest revision and outcome. If a custom domain or repository name changes the base path, update the build script, verifier and preview instructions together before publishing.

The build job checks out the public repositories side by side without persisting Git credentials. It uses read-only repository access. The deployment job receives Pages write and OIDC token permissions and does not run project code. No personal token or repository secret is needed for this public-source configuration. Keep private drafts out of the published tree, including Notes.

## Updating content and recovery

Review the changes in LoreOfOrion, including added files, Notes and removals. Update `spheres-of-orion/lore-revision.txt` to the approved full lowercase commit SHA in the application repository. Repeat local verification and review the manifest inventory before submitting the change. The historical inventory test stays pinned to the original discovery revision. CI fetches full lore history so that fixture remains available. New releases require deliberate pin updates and publication.

If checks fail, inspect the failing step and correct the source access, pin, rendering error or asset paths before retrying. A failed verification prevents the upload. For a content rollback, restore the last verified lore pin in a reviewed change. For an application rollback, prepare a reviewed change restoring the last known good application and lockfile. Run checks and obtain publication authorization again. Verify the restored revision on the live site.

## Readiness record

Local checks passed with a clean install from the npm cache, 11 Node tests, the Pages artifact verifier and a headless Edge preview under the target path. The verifier checks entry assets, source provenance, document IDs, HTML presence, unexpected content files, hidden entries and symbolic links. The YAML parsed successfully and all four action commit references resolved on GitHub. GitHub-hosted execution, Pages settings, environment rules and the live URL remain unverified.
