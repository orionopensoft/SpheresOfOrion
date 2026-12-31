# Development roadmap

Discovery, [initial requirements](requirements.md), the [content contract and export](content-contract.md), the Bootstrap shell, [reader integration](architecture.md), [Phase 5 acceptance](phase-5-acceptance.md) and local [release preparation](release.md) are complete. GitHub Pages will serve the project at `/SpheresOfOrion/`. See the release guide for automated publication from LoreOfOrion main.

| Milestone | Primary owner | Completion evidence |
| --- | --- | --- |
| 1. Content contract | Software Architect | Confirm node identities, URL collisions, rename handling, ordering and parser evaluation with Content Integration. |
| 2. Content export | Content Integration Developer | Reproduce the [inventory](content-discovery.md), including Notes and nested folders. Verify sanitization, source failure handling and revision tracking. |
| 3. Application shell | UI/UX Developer | Demonstrate responsive Bootstrap navigation, accessible expansion controls and reading states. |
| 4. Reader integration | Feature Developer | Connect the [content service](architecture.md), directory, documents, breadcrumbs, history and direct links. |
| 5. Acceptance | QA & Testing | Independently verify the requirements, source fidelity, failure states, accessibility and production build. |
| 6. Release preparation | Documentation & Release | Confirm host and base path, document setup and rebuilds, and report deployment readiness. |

The Coordinator tracks dependencies, acceptance evidence and unresolved decisions. Include QA during each milestone. Publication and deployment require separate authorization.
