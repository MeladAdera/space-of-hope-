# Identity: logo, icons, share image

## The logo

A sprout with two leaves: the light one is what grows, the dark one is what is already there. It is the same idea as the leaves on the city trees.

| Version | Where | Source |
|---|---|---|
| **Light** (dark sprout in a light green circle) | Header, footer, About, Admin login | `frontend/src/components/layout/logo-mark.tsx` and `docs/design/logo/logo.svg` |
| **Dark** (light sprout in a dark green circle) | The browser tab (favicon) | `docs/design/logo/logo-dark.svg` → `frontend/src/app/icon.svg` and `favicon.ico` |
| **Phone icon** (dark green square, no circle: phones round the corners themselves) | When someone adds the site to their home screen | `docs/design/logo/app-icon.svg` → `frontend/src/app/apple-icon.png` (180×180) |

Colours: dark green `#124b31`, light green `#e7f5ce`, leaf green `#9dc27a`, cream page `#fbf5eb`.

**Why a dark favicon:** at 16px the light circle disappears on a light browser tab. The dark circle reads well on light and dark tabs.

**Change from the first version:** the sprout is 22% bigger and centred by eye (the big leaf on the right made it look off to the side).

## The share image

`frontend/src/app/opengraph-image.png` (1200×630), with its alt text in `opengraph-image.alt.txt`. It shows when a link is shared on WhatsApp, Facebook, X or Telegram: the cream page colour, the logo, «مساحة أمل» in the heading font, and «ورقة صغيرة منك، بتكبّر شجرة مدينتك.», with a faint sprout in the corner.

All pages use it for now. The share title and description come from `Metadata.title` and `Metadata.description` in `messages/ar.json`.

`NEXT_PUBLIC_SITE_URL` (optional) is the public address, used to build full image links. On Vercel, Next uses the production address when it is not set.

Preview of the tab, the phone icon and a WhatsApp card: `docs/design/logo/preview.png`.

## Remake the images

The PNG and ICO files are made from the SVGs. The share image needs the site fonts, so the dev server must be running:

```bash
npm run dev:frontend   # in another terminal
PLAYWRIGHT=/path/to/node_modules/playwright CHROME=/usr/bin/google-chrome \
  node docs/design/logo/make-images.cjs
```

If you change the logo, change `logo-mark.tsx` and the 3 SVGs together.
