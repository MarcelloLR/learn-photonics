# Photonics Academy

A self-study curriculum in photonics: controlling and sensing with light. It covers the electrical and optical foundations, devices, integrated photonics, RF, instrumentation, lasers, optical sensing, co-packaged optics and the photonics industry, with interactive labs, a glossary and flashcards.

It grew out of an earlier co-packaged optics course (CPO Academy). The CPO material is now one track among the others.

## How it is built

There is no framework, bundler or build step. The site is plain static files:

```
index.html        page shell; loads KaTeX, the stylesheet and every script in order
css/style.css     all styling (dark and light themes)
js/trees.js       the curriculum structure: tracks ("trees"), stages, prerequisites, chapter order
js/tree-*.js      chapter content for each track, added with MODULES.push({...})
js/siph-*.js, js/elec-*.js, js/content-*.js, js/optics.js
                  chapters inherited from the original CPO course
js/labs*.js       interactive labs (canvas plots and sliders), added with LABS.push({...})
js/lab-tasks.js   tasks attached to the labs
js/resources.js   reading list and resources
js/app.js         hash router (#/t/<track>, #/labs, #/glossary, #/flashcards, ...), rendering, progress
```

- Math is rendered with [KaTeX](https://katex.org/) from the jsDelivr CDN, and fonts come from Google Fonts, so pages need an internet connection to render fully.
- Progress, the selected track and the theme are saved in the browser's `localStorage`. They stay on one device and one browser.
- A chapter shows as "ready" once a `MODULES.push` entry exists for an id listed in `js/trees.js`.

## Running it locally

Any static file server works. From the repo root:

```bash
python3 -m http.server 8420
```

Then open <http://127.0.0.1:8420/>.

Alternatives: `npx serve .` (Node) or the VS Code "Live Server" extension. Opening `index.html` directly with `file://` mostly works too, but a local server is more reliable.

## Editing content

1. Add or edit a chapter in the matching `js/tree-<track>.js` file with `MODULES.push({ id: "...", title: "...", ... })`. Copy the shape of an existing chapter.
2. Make sure its `id` appears in that track's `chapters` list in `js/trees.js`.
3. If you add a new `.js` file, add a `<script>` tag for it in `index.html`, before `js/app.js`. Order matters: content files must load before `app.js`.
4. Scripts and the stylesheet are loaded with a `?v=21` suffix to defeat browser caching. After changing files, bump that number everywhere in `index.html` (for example to `?v=22`) so visitors get the new version:

   ```bash
   sed -i '' 's/?v=21/?v=22/g' index.html   # macOS; on Linux drop the ''
   ```

## Hosting it

Because it is static, any static host works. There is nothing to build; publish the repo root as-is.

### GitHub Pages (simplest)

1. Create the repo and push:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: Photonics Academy"
   git branch -M main
   git remote add origin https://github.com/<your-username>/photon-academy.git
   git push -u origin main
   ```

2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
3. After a minute the site is live at `https://<your-username>.github.io/photon-academy/`.

The empty `.nojekyll` file tells GitHub Pages to serve the files as they are, without running Jekyll. Every push to `main` redeploys automatically.

GitHub Pages on a free account requires the repository to be public. A private repo needs a paid plan, or use one of the hosts below.

### Netlify or Cloudflare Pages

1. Push the repo to GitHub (step 1 above).
2. In Netlify (**Add new site → Import an existing project**) or Cloudflare Pages (**Create → Pages → Connect to Git**), pick the repo.
3. Leave the build command empty and set the publish/output directory to `/` (the repo root).
4. Deploy. Both give you a URL right away and redeploy on every push; both support private repos on their free tiers.

### Custom domain

All three hosts support a custom domain in their settings. Add the domain there, then create the DNS record they show you (usually a `CNAME` pointing to the host).
