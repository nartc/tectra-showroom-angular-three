<p align="center"><img src="docs/screens/home.jpg" alt="Showroom: a leather lounge chair on a studio podium next to the headline “Sit with it.”" /></p>

<h1 align="center">Showroom, on Angular Three</h1>

<p align="center"><strong>Tectra Showroom with its 3D stage rewritten in <a href="https://angularthree.org">Angular Three</a> v5.</strong><br />A step-by-step conversion of <a href="https://github.com/kulakovskyi/tectra-showroom">kulakovskyi/tectra-showroom</a>, written up on <a href="https://nartc.me/blog/convert-threejs-to-angular-three-v5">nartc.me</a>.</p>

<p align="center">
  <a href="https://github.com/kulakovskyi/tectra-showroom"><strong>Original project</strong></a> ·
  <a href="https://nartc.me/blog/convert-threejs-to-angular-three-v5">The post</a> ·
  <a href="#the-steps">The steps</a> ·
  <a href="ARCHITECTURE.md">Architecture</a>
</p>

<p align="center">
  <img alt="Angular 22" src="https://img.shields.io/badge/Angular-22-dd0031" />
  <img alt="three.js" src="https://img.shields.io/badge/three.js-r187-111" />
  <img alt="Angular Three 5" src="https://img.shields.io/badge/Angular_Three-5-111" />
  <img alt="tectra" src="https://img.shields.io/badge/UI-tectra-b45309" />
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-2b7a3d" />
</p>

## The steps

Showroom was built by [@kulakovskyi](https://github.com/kulakovskyi) with a hand-written three.js stage. This repository keeps that history and adds one commit per step of the conversion, each tagged, so you can check out any step and run it:

| Tag       | Step                                                             |
| --------- | ---------------------------------------------------------------- |
| `step-01` | add Angular Three and provide its renderer on the 3D routes      |
| `step-02` | render the product page's empty studio with Angular Three        |
| `step-03` | load the product model with `gltfResource`                       |
| `step-04` | frame the product with orbit controls                            |
| `step-05` | swap and recolour products in their own components               |
| `step-06` | hotspots with `ngts-html` and a camera focus                     |
| `step-07` | room mode and Size labels                                        |
| `step-08` | the hero and links page render their own canvas                  |
| `step-09` | `SnapshotStudio` for catalog pictures, a slim `StageService`     |
| `step-10` | ambient occlusion and neutral tone mapping in an effect composer |
| `step-11` | repository clean-up: no deploy, no Dependabot, this README       |

The rest of this README is the original's, updated where the conversion changed what it says.

Showroom is a storefront template for shops with a handful of beautiful things — furniture, ceramics, lamps, sneakers, anything you have a 3D model of. One file describes the brand, the products, their options and the pages; the site renders every product live in a photo studio, so buyers see the exact colour they pick before they order.

It is also a showcase of [tectra](https://tectra-ng.com): the configurator, cart, checkout and pages are built from its components.

## What is inside

- **A live photo studio.** Every product stands on a podium in soft HDRI studio light with a real shadow. Drag to turn it, scroll or pinch to zoom; it turns by itself when left alone, and swaps smoothly to the next product.
- **A configurator that recolours the model.** Swatches recolour upholstery, wood, glaze or fabric on the model itself — hue, saturation, brightness or a tint, limited to the right parts of the texture — and the price follows every choice, extra and quantity.
- **Hotspots.** Dots on the model open short stories about the details, and the camera flies to them.
- **See it in a room, at real size.** One switch moves the product from the studio into a furnished room with a parquet floor and plaster walls; another draws its width, depth and height on the model.
- **Shop the look.** A furnished room on the home page, rendered from your products, with a dot on every piece, its price and one button to add the whole look to the cart.
- **Saved pieces and shareable configurations.** Hearts on every product, a saved filter in the shop, and the chosen colours kept in the address so a link opens the same configuration.
- **A shop.** Categories, sorting and product cards whose pictures the 3D stage paints, in the default colour, at load.
- **A cart and a checkout without a server.** The cart stays in the browser. A three-step checkout (details, delivery, send) prepares the order as an e-mail, a WhatsApp message or a Telegram message to the shop — no payment provider, no backend, nothing to keep running.
- **A home page from blocks.** A hero with the product in 3D and a colour picker right in it, then any of: collection, features, shop the look, story, testimonials, FAQ, newsletter.
- **Furnish a room.** A real-size room you set up yourself: add pieces from the shop (or straight from a product page), drag and turn them, put vases and plants on the tables, light it for any hour and walk through it — the total adds up, and one button puts the whole room in the cart.
- **A link-in-bio page.** Your links, a turning product and your favourites, for the profile link on social networks.
- **Fast.** The first page loads about the same small bundle as before; three.js and Angular Three come with the routes that draw a 3D scene. Each model is 0.1–0.9 MB.

<table>
  <tr>
    <td><img src="docs/screens/product.jpg" alt="The product page: the chair in sage leather with a hotspot, swatches and the price" /></td>
    <td><img src="docs/screens/configurator.jpg" alt="The armchair configured with cognac cushions and a walnut frame" /></td>
  </tr>
  <tr>
    <td><img src="docs/screens/recolor.jpg" alt="The lounge chair recoloured in sage and oxblood while the walnut shell stays walnut" /></td>
    <td><img src="docs/screens/shop.jpg" alt="The shop with tables, a vase, a pendant lamp and cushions" /></td>
  </tr>
  <tr>
    <td><img src="docs/screens/planner.jpg" alt="Furnish a room: a living room built from the shop's pieces with the total" /></td>
    <td><img src="docs/screens/configurator.jpg" alt="The armchair configured with cognac cushions and a walnut frame" /></td>
  </tr>
  <tr>
    <td><img src="docs/screens/room.jpg" alt="The salon chair in a furnished room at real size" /></td>
    <td><img src="docs/screens/look.jpg" alt="Shop the look: a living room with a dot on every piece" /></td>
  </tr>
  <tr>
    <td><img src="docs/screens/cart.jpg" alt="The cart with two vases in different glazes" /></td>
    <td><img src="docs/screens/links.jpg" alt="The link-in-bio page with a turning chair" /></td>
  </tr>
</table>

<p align="center"><img src="docs/screens/mobile.jpg" alt="The home page on a phone" width="300" /></p>

## Make it your store

1. **Use this template** on GitHub (or clone it) and run it:
   ```bash
   npm install
   npm start   # http://127.0.0.1:4700
   ```
2. **Put your models** (`.glb`) in `apps/showroom/public/models/`. Keep them light: `npx gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024`. Free CC0 models: [Poly Haven](https://polyhaven.com/models) — `npm run models -- <folder>` fetches and optimizes the demo ones.
3. **Edit `apps/showroom/public/content/store.json`**: brand, colours, products, options, pages, checkout. No code changes needed.
4. **Deploy** anywhere that serves static files. `wrangler.jsonc` is ready for Cloudflare Workers: add your domain to it and run `npx wrangler deploy`. CI here only checks.

## store.json

```jsonc
{
  "brand": {
    "name": "Halden",
    "tagline": "Objects for slow living",
    "monogram": "H",
    "primary": "amber", // tectra accent: blue, green, teal, emerald, orange, amber, rose, violet, …
    "surface": "stone", // tectra surface: ink, slate, zinc, neutral, stone, taupe, olive, …
    "backdrop": ["#f4efe8", "#ddd3c6"],
    "podium": "#efe7dd",
    "footer": "Text under the footer",
  },
  "currency": "EUR",
  "locale": "en-IE",
  "checkout": {
    "channels": ["email", "whatsapp", "telegram"],
    "email": "orders@example.com",
    "whatsapp": "+351000000000",
    "telegram": "your_shop",
    "note": "What happens after the order is sent",
    "deliveries": [{ "id": "standard", "label": "Standard, 5–8 days", "price": 0 }],
  },
  "home": {
    "hero": { "product": "lounge-chair", "eyebrow": "New", "title": "Sit with it.", "text": "…", "cta": "Shop the collection" },
    "blocks": [
      { "type": "featured", "title": "The collection", "products": ["lounge-chair", "vase"] },
      { "type": "features", "items": [{ "icon": "truck", "title": "Free delivery", "text": "…" }] },
      {
        "type": "look",
        "eyebrow": "Shop the look",
        "title": "One room",
        "items": [
          { "product": "sofa", "at": [0, -0.75], "turn": 0 },
          { "product": "ottoman", "at": [-1.15, 0.75], "turn": 15, "choices": { "leather": "cognac" } },
        ],
      },
      { "type": "story", "title": "…", "text": "…", "product": "lounge-chair", "cta": { "label": "Configure", "url": "/p/lounge-chair" } },
      { "type": "testimonials", "items": [{ "quote": "…", "name": "Mara L.", "rating": 5 }] },
      { "type": "faq", "items": [{ "question": "…", "answer": "…" }] },
      { "type": "newsletter", "title": "Slow letters", "button": "Subscribe", "email": "letters@example.com" },
    ],
  },
  "links": {
    "name": "Halden Studio",
    "bio": "…",
    "items": [{ "label": "Shop", "url": "/shop", "icon": "shopping-bag" }],
    "featured": ["vase"],
  },
  "products": [
    {
      "id": "lounge-chair",
      "name": "Ostra Lounge Chair",
      "category": "Seating",
      "price": 1290,
      "compareAt": 1490,
      "model": "models/lounge-chair.glb",
      "short": "One line for cards",
      "description": "A paragraph",
      "badge": "Bestseller",
      "rating": 4.8,
      "reviews": 124,
      "hotspots": [{ "at": [0.5, 0.62, 0.78], "title": "Aniline leather", "text": "…" }],
      "size": [82, 86, 98],
      "options": [
        {
          "id": "leather",
          "label": "Leather",
          "type": "swatch",
          "choices": [
            { "id": "cognac", "label": "Cognac", "color": "#8a5634" },
            {
              "id": "sage",
              "label": "Sage",
              "color": "#7d8a6a",
              "price": 60,
              "look": { "*": { "hue": 0.17, "saturation": 0.42, "range": [0.45, 0.58], "saturationBelow": [0.76, 0.81] } },
            },
          ],
        },
        {
          "id": "base",
          "label": "Base",
          "type": "choice",
          "choices": [
            { "id": "swivel", "label": "Swivel" },
            { "id": "recline", "label": "Recline", "price": 140 },
          ],
        },
      ],
      "extras": [{ "id": "care", "label": "Leather care kit", "price": 29 }],
      "details": [{ "title": "Dimensions", "text": "W 82 × D 86 × H 98 cm" }],
    },
  ],
}
```

Icons are names from [tectra icons](https://tectra-ng.com/icons). Hotspot `at` is a point in the product's bounding box, from `[0, 0, 0]` (left, bottom, back) to `[1, 1, 1]`; the dot then snaps onto the model's surface. `size` is width, depth and height in centimetres: it scales the product in the room view and labels the Size overlay. In a `look` block, `at` is a place on the floor in metres from the middle of the room, `turn` a rotation in degrees and `choices` the colours shown.

### Recolouring a model

A choice's `look` recolours materials of the model by name (`*` for all). Only texels inside the limits change, so metal, black parts or a wooden frame next to leather keep their colour.

| Field                        | What it does                                                                                          |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- |
| `hue`                        | Turns the hue (0–1 is a full turn)                                                                    |
| `saturation`, `value`        | Scale saturation and brightness                                                                       |
| `tint`, `tintAmount`, `gain` | Paint a colour over the texture's light and shade (`gain` lifts dark materials such as black leather) |
| `range`                      | Saturation from which texels change (`[from, fully]`)                                                 |
| `saturationBelow`            | Saturation above which texels stay as they are                                                        |
| `below`                      | Brightness above which texels stay as they are                                                        |

Values are in linear colour. To find limits for your texture, compare the saturation and brightness of the part you want to recolour with the parts next to it.

## Project layout

```
apps/showroom                      the Angular app shell; public/ holds content/store.json, models/ and env/
libs/showroom-engine/core          types, the recolour shader, look helpers
libs/showroom-engine/stage         the stage's three.js parts (staging, recolouring, swaps, room) and SnapshotStudio
libs/showroom-engine/scene         SceneHost: renderer, frame loop, models, HDRI light and rooms
libs/showroom-engine/planner       PlannerScene: the room you furnish
libs/showroom-pages/shared/stage   the 3D stage in Angular Three: shw-stage-scene and its parts
libs/showroom-pages/shared/...     app core (theme from the brand), store + cart + stage services, header, footer, product card
libs/showroom-pages/features/...   home, shop, product, cart and checkout, links, room planner
libs/showroom-pages/shell          layout and routes
```

Details and rules: [ARCHITECTURE.md](ARCHITECTURE.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).

| Script                       |                                                                         |
| ---------------------------- | ----------------------------------------------------------------------- |
| `npm start`                  | dev server on 4700                                                      |
| `npm run build`              | production build into `dist/apps/showroom`, plus `3rdpartylicenses.txt` |
| `npm run check`              | structure check, lint, production build                                 |
| `npm run models -- <folder>` | download the demo models from Poly Haven and optimize them              |

## Credits

The demo store, Halden, and its people are made up. The 3D models, the light and the room textures are from [Poly Haven](https://polyhaven.com) (CC0) — see [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

## License

[MIT](LICENSE)
