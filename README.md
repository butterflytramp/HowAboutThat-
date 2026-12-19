# Studio HAT! Website

Connected repository: [butterflytramp/HowAboutThat-](https://github.com/butterflytramp/HowAboutThat-).

## Current website

The working website is in **`src/`**. Its 746 files were verified against the current `staging.howaboutthat.in` deployment on 19 December 2026. This includes the recent testimonials, brief form, case studies and their artwork. See [the source verification record](docs/source-sync.md).

- Red homepage: [src/RedHeroFold.html](src/RedHeroFold.html)
- Work page: [src/RedWork.html](src/RedWork.html)
- Case studies: `src/red-cases/`
- Artwork and fonts: `src/assets/`

The existing `src/index.html` is preserved exactly as deployed. Open `RedHeroFold.html` to review the red homepage.

## Preview locally

From this project folder, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory src
```

Open <http://127.0.0.1:8000/RedHeroFold.html>. This is a static HTML/CSS/JavaScript website; no package installation or build is required to preview it. Use `src` as the document root when configuring a static host.

## Git and older versions

`origin` points to `https://github.com/butterflytramp/HowAboutThat-.git`. The existing July prototype and its original commit are preserved. The current website import is on `codex/latest-website`; connecting the project does not publish a deployment or automatically push changes.

The original local exports, review folders, ZIPs and ChatGPT conversation index remain in this workspace. `.gitignore` keeps them out of the repository. It allows `src/`, this README, `.gitignore` and `docs/source-sync.md`; update that list if adding another project directory or configuration file.

Figma designs and Google Drive originals remain in their original services. The verification covers all 746 files in the current staging website.
