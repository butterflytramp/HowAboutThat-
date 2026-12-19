# Website source verification — 19 December 2026

## GitHub connection

- Repository: [butterflytramp/HowAboutThat-](https://github.com/butterflytramp/HowAboutThat-)
- Remote: `origin` → `https://github.com/butterflytramp/HowAboutThat-.git`
- Existing default-branch commit: `e05913b3a04513224b3b9b591a24267e4d64c96e`, dated 19 July 2026.
- That commit contains one uploaded prototype: `how-about-that-vhs (3).html`. It is older than the current website.
- The existing history and prototype were retained. The current website was imported locally on `codex/latest-website`.

## Current source and verification

- Website source: `src/`, copied from the preserved local `HAT-Case-Study-Review-Dec16/` folder.
- Verified against: [current staging](https://staging.howaboutthat.in/RedHeroFold.html).
- Vercel project: `hat-staging` (`prj_82fa7s5D5d2tTPob1WJ7PFg6dahn`).
- Deployment: `dpl_BZC6TVDCWfkUsedSDap9aZUA3N5w`, created 18 December 2026 at 20:45:27 IST.
- Total source files reported by Vercel: **746**.
- Vercel returned 530 source paths and content identifiers. All **530** local files matched those SHA-1 identifiers.
- The API omitted 216 files in nested asset directories. Each of the remaining **216** local files was compared with the bytes served at its staging URL; all matched.
- The staging domain was checked again afterward and still referred to the same deployment.
- The `src/` copy was also compared with the verified local source before committing.

Result: **all 746 website files match the current staging deployment**. This includes the assets omitted from Vercel's partial file-tree response.

Detailed source-manifest and per-file comparison reports are retained locally in `docs/staging-source-manifest.json` and `docs/staging-verification.json`. They are excluded from Git along with the original ChatGPT reference index and older handover notes.

## Scope

This import preserves the deployed source without redesigning pages or combining older prototype variants. No live deployment was changed. External Figma and Google Drive originals are outside the 746-file website verification.
