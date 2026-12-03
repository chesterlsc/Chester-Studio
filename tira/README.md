# TIRA — one-product store

Static site: `index.html`, `css/style.css`, `js/app.js`. No build step, no dependencies.
Open `index.html` through any web host (GitHub Pages, Netlify, Cloudflare Pages, Vercel).

## Change prices, stock, links
Edit `js/config.js` only: kit prices, units left, Messenger page, order inbox URL, Meta/TikTok pixel IDs.

## Get orders
- **Google Sheet inbox:** follow `order-endpoint/README.md`, paste the URL into `orderEndpoint`.
- **Messenger only:** set `messengerPage`; checkout opens Messenger with the order typed out.

## Swap in your own photos and video (same file names)
| File | What to shoot |
|---|---|
| `media/tira-body.png` | The frame alone, transparent background, tall (at least 1200 px high) |
| `media/kit-solo.jpg`, `kit-duo.jpg`, `kit-pro.jpg` | Each kit laid flat on white, square |
| `media/hero.mp4` | Your 15 s vertical ad (9:16). Its section appears by itself once the file exists |

The product images now are cut from the supplier listing thumbnails, so they are low resolution: replace them once your units arrive.
Stock photos (`steel-balls*.jpg`, `old-slingshot.jpg`) are from Unsplash under the Unsplash License.
