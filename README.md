# Web Showcase

Live demo websites plus an Instagram carousel generator for [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/).

**All demos:** https://hellosifat-dev.github.io/web-showcase/

| Portfolio websites | Business websites |
|---|---|
| [Mira Sol](https://hellosifat-dev.github.io/web-showcase/mira-sol/): UI/UX designer | [Ember & Oak](https://hellosifat-dev.github.io/web-showcase/ember-oak/): restaurant & bar |
| [Arif.dev](https://hellosifat-dev.github.io/web-showcase/arif-dev/): full-stack developer | [BrightSmile](https://hellosifat-dev.github.io/web-showcase/brightsmile/): dental clinic |
| [Lumen Frames](https://hellosifat-dev.github.io/web-showcase/lumen-frames/): photographer | [Haven Estates](https://hellosifat-dev.github.io/web-showcase/haven-estates/): real estate |
| [Studio Ostra](https://hellosifat-dev.github.io/web-showcase/studio-ostra/): architecture studio | [Pulse Fitness](https://hellosifat-dev.github.io/web-showcase/pulse-fitness/): gym |
| [Kai Motion](https://hellosifat-dev.github.io/web-showcase/kai-motion/): 3D & motion designer | [Flowly](https://hellosifat-dev.github.io/web-showcase/flowly/): SaaS product |

All brands are fictional. Photos are from [Unsplash](https://unsplash.com/license).

## Layout

```
sites/<slug>/index.html   each demo website (self-contained, deployed to GitHub Pages)
sites/index.html          gallery page (generated)
posts.config.json         Instagram posts: handle, themes, cover photos, sites, captions
posts/<post-id>/          ready-to-post slides (1080x1350) + caption.txt
tools/shoot.mjs           screenshots every site (desktop, mobile, thumbnails)
tools/build-gallery.mjs   builds sites/index.html
tools/render.mjs          renders the carousel slides + captions
INSTAGRAM-PLAN.md         profile and content plan
```

## Make a new post

1. Add the new sites under `sites/<slug>/index.html`.
2. Add a post to `posts.config.json` (pick a `coverImage` id from an Unsplash photo URL and a `theme`: amber, violet, mint, rose).
3. Run:

```sh
npm install
npm run build        # screenshots -> gallery -> slides
```

4. Push. GitHub Actions deploys `sites/` to Pages, and the slides are in `posts/<post-id>/`.

Uses `playwright-core` with the installed Microsoft Edge, so there's no browser download.
