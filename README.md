# Web Showcase

Instagram carousel generator for [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/), plus the gallery builder for my website demos.

**All demos:** https://demos.sifat.codes/

Each demo site has its own repository and is hosted on its own subdomain:

| Portfolio websites | Business websites |
|---|---|
| [Mira Sol](https://mira-sol.sifat.codes/) · [repo](https://github.com/hellosifat-dev/mira-sol-site): UI/UX designer | [Ember & Oak](https://ember-oak.sifat.codes/) · [repo](https://github.com/hellosifat-dev/ember-oak-site): restaurant & bar |
| [Arif.dev](https://arif-dev.sifat.codes/) · [repo](https://github.com/hellosifat-dev/arif-dev-site): full-stack developer | [BrightSmile](https://brightsmile.sifat.codes/) · [repo](https://github.com/hellosifat-dev/brightsmile-site): dental clinic |
| [Lumen Frames](https://lumen-frames.sifat.codes/) · [repo](https://github.com/hellosifat-dev/lumen-frames-site): photographer | [Haven Estates](https://haven-estates.sifat.codes/) · [repo](https://github.com/hellosifat-dev/haven-estates-site): real estate |
| [Studio Ostra](https://studio-ostra.sifat.codes/) · [repo](https://github.com/hellosifat-dev/studio-ostra-site): architecture studio | [Pulse Fitness](https://pulse-fitness.sifat.codes/) · [repo](https://github.com/hellosifat-dev/pulse-fitness-site): gym |
| [Kai Motion](https://kai-motion.sifat.codes/) · [repo](https://github.com/hellosifat-dev/kai-motion-site): 3D & motion designer | [Flowly](https://flowly.sifat.codes/) · [repo](https://github.com/hellosifat-dev/flowly-site): SaaS product |

Every repo is also published on GitHub Pages as a free mirror, at `https://hellosifat-dev.github.io/<slug>-site/`. Each page's canonical URL points to its `sifat.codes` address, so search engines treat that one as the main copy.

All brands are fictional. Photos are from [Unsplash](https://unsplash.com/license).

## Layout

The site repos are cloned next to this one, in `../web-demos/<slug>/` (the gallery in `../web-demos/demos/`).

```
posts.config.json         posts, themes, cover photos, sites, captions, site/gallery URLs
posts/<post-id>/          ready-to-post slides (1080x1350) + caption.txt
shots/                    site screenshots used on the slides
tools/shoot.mjs           screenshots every site (desktop, mobile, gallery thumbnails)
tools/build-gallery.mjs   builds ../web-demos/demos/index.html
tools/render.mjs          renders the carousel slides + captions
INSTAGRAM-PLAN.md         profile and content plan
```

## Make a new post

1. Create the site in its own repo `<slug>-site`, cloned to `../web-demos/<slug>/`, and host it at `https://<slug>.sifat.codes/`.
2. Add a post to `posts.config.json` (pick a `coverImage` id from an Unsplash photo URL and a `theme`: amber, violet, mint, rose).
3. Run:

```sh
npm install
npm run build        # screenshots -> gallery -> slides
```

4. Commit and push the gallery repo (`../web-demos/demos`); the slides are in `posts/<post-id>/`.

Uses `playwright-core` with the installed Microsoft Edge, so there's no browser download.
