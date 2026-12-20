# Web Showcase

Instagram carousel and reel tools for [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/), used to show my website demos.

Created by [Sifat Ahmed (সিফাত আহমেদ)](https://sifat.email/), a full-stack software developer from Bangladesh.

**All websites and source code:** https://sifat.codes/#websites

The sites live in one repository per category, and each one is hosted at `https://<slug>.sifat.codes/`:

- [portfolio-websites](https://github.com/hellosifat-dev/portfolio-websites)
- [business-websites](https://github.com/hellosifat-dev/business-websites)
- [product-websites](https://github.com/hellosifat-dev/product-websites)
- [saas-websites](https://github.com/hellosifat-dev/saas-websites)

All brands are fictional. Photos are from [Unsplash](https://unsplash.com/license).

## Paak

[32-second desktop reel, cover, captions, carousel and render source](reel2/posts/paak/) · [Live site](https://paak.sifat.codes/)

## Posts

| Folder | Sites |
|---|---|
| `posts/01-portfolio-websites` | Mira Sol, Arif.dev, Lumen Frames, Studio Ostra, Kai Motion |
| `posts/02-business-websites` | Ember & Oak, BrightSmile, Haven Estates, Pulse Fitness, Flowly |
| `posts/03-product-websites` | Shonali Cha, Rasa Press, Maison Noor, Sonora One |
| `posts/04-3d-websites` | Nova Hale, Kenzo Arai, Iris Vale, Meridian, Terra Habitat |

## Layout

```
posts.config.json         posts, themes, cover photos, sites, captions, URLs
posts/<post-id>/          ready-to-post slides (1080x1350) + caption.txt
shots/                    site screenshots used on the slides
tools/shoot.mjs           screenshots the live sites (desktop, mobile)
tools/render.mjs          renders the carousel slides + captions
tools/build-gallery.mjs   builds the older demos.sifat.codes gallery page
reel/                     screen recording, reel composer and music generator
INSTAGRAM-PLAN.md         profile and content plan
```

## Make a new post

1. Add a post to `posts.config.json` (pick a `coverImage` id from an Unsplash photo URL and a `theme`: amber, violet, mint, rose).
2. Run:

```sh
npm install
node tools/shoot.mjs <slug> [slug...]
node tools/render.mjs <post-id>
```

`npm run build` does both steps for every post. The slides are in `posts/<post-id>/`.

Uses `playwright-core` with the installed Microsoft Edge, so there's no browser download.
