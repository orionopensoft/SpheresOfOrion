# Phase 5 acceptance

The reviewed working tree passed the [initial release criteria](requirements.md) against [LoreOfOrion revision 6b908c4](content-discovery.md). Independent QA found no remaining blockers. This assessment covers local production previews. It does not authorize publication.

## Evidence

| Check | Result |
| --- | --- |
| Node 24.13 tests | All 11 passed, including synthetic folder discovery, ordering, collisions, invalid references, unsafe Markdown and routing. |
| Independent fidelity review | All 20 source paths matched. Parsed text and tag sequences matched all 11 populated documents, including 109 headings and four tables. Nine empty documents remained visible. |
| Navigation | Five root categories and six folders including Notes. The paired Propiti folder and document share one route, yielding 25 distinct entries. Direct loads, reload, breadcrumbs, Back, Forward and unknown-link recovery passed. |
| Responsive rendering | Edge opened each of the 25 routes at widths of 320, 768, 1024 and 1440 CSS pixels. No page-level horizontal overflow occurred. Browser article text matched exported HTML text. |
| Accessibility | Verified skip link, keyboard expansion, visible focus, mobile drawer dismissal and focus return, and navigation under reduced motion. |
| Failure handling | Verified retry after a manifest 503, document 404 and 500, malformed JSON, mismatched ID, event attribute and unsafe link. A delayed response did not overwrite a later selection. |
| Artifacts | The manifest identified the pinned source. Independent inspection found no Obsidian settings, local paths or common credential patterns in the build. |
| Hosting paths | Production builds and reader journeys passed at both the root and `/orion/`. |

## Fixed regression

Bootstrap button styling suppressed visible keyboard focus on the header and inactive tree links. Removing that styling restored native outlines. Independent QA confirmed focus on the home link, active and inactive tree links, and expansion controls in the rebuilt preview.

## Repeating the checks

Follow the [setup instructions](content-contract.md). From `spheres-of-orion/`, run `npm test`, `npm run build` and `npm run preview`. Repeat the [subpath build and preview](architecture.md) with the same base on both commands. The browser checks below are separate from the Node suite.

1. Tab from the skip link through the header and tree. Check visible focus on every stop. Expand The Spheres of Orion with Enter and Propiti with Space. Open Votdare, follow the Propiti breadcrumb and select Kapia. Refresh and use Back and Forward.
2. On a narrow viewport, open the drawer, expand nested folders and press Escape. Check focus returns to Browse lore. Reopen and select a document. Check focus moves to the reading heading.
3. Traverse manifest entries at the widths above. Check selected titles, current links, breadcrumbs, empty indicators and table scrolling. Test a missing ID and the directory recovery link.
4. In a disposable local preview, intercept manifest and document requests to simulate the failures above. Check the alert, absence of unsafe markup and successful retry after removing each override. Delay a document request and immediately return home.

## Scope limits

Browser checks used headless Edge on Windows. Physical devices, other browser engines and screen readers were not tested. This is not a WCAG certification. Eight heading-level jumps originated in canonical Markdown and were preserved for source fidelity.
