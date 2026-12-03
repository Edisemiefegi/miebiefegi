# Miebi Efegi — Portfolio

A static site: no build step and no dependencies. Upload the folder to any static host (Netlify, Vercel, GitHub Pages, cPanel).

## Updating content

Everything lives in **`js/content.js`**. Edit it, save it, and refresh the page.

### Adding a video

Paste a link into a project's `video` field. It plays inside the website, with no trip to TikTok:

```js
video: "https://vt.tiktok.com/ZSsbNGtEQ/"
```

These links work:

- TikTok: full links or short `vt.tiktok.com` share links
- Instagram: reels and posts
- YouTube: normal videos and Shorts
- Vimeo
- Your own video files, such as `assets/work/clip.mp4`

Use `shape: "wide"` for landscape (16:9) videos. Vertical is the default. Projects with no link show a "Video coming soon" tile.

### Adding a project

Copy one project block, give it a new `id`, and set its `type`:

- `"brand"`: shows as a large card next to its description
- `"creative"`: shows as a smaller card in the grid

To make a project play in the hero, set `featured: true`.

### Contact details

`email` and `tiktok` in `window.SITE` are set to bimithecreator@gmail.com and `@bimithecreator`.

### Contact form

Paste a Formspree (or similar) URL into `formEndpoint` to receive messages. If you only set `email`, the form opens the visitor's email app instead.

### Portrait

Save a photo as `assets/img/miebi-about.jpg` (4:5 works best), then set `aboutPortrait`.

### After editing CSS or JS

Raise the `?v=2` number on the CSS and JS links in `index.html` so visitors don't get an old cached copy.

### Before launch

Replace `https://example.com/` in `index.html` with the real domain, and add a 1200×630 share image at `assets/img/og-image.jpg`.
