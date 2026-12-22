# Architecture

An Nx integrated monorepo. The app is only a shell; everything else lives in small libraries with one barrel each, tagged by **type** and **scope** and guarded by `@nx/enforce-module-boundaries` and `scripts/check-structure.mjs`.

```
apps/showroom                                   type:app      main.ts reads content/store.json, then boots with the brand's tectra theme
libs/
  showroom-engine/                              three.js, no Angular
    core    @showroom-engine/core               type:util     types (looks, hotspots, framing), the recolour GLSL, look merging
    stage   @showroom-engine/stage              type:util     the stage's three.js parts (model staging, recolouring, swap poses, hotspot snapping, size lines, the room), SnapshotStudio for the catalog pictures
    scene   @showroom-engine/scene              type:util     SceneHost (renderer, loop, resize, models, HDRI light), rooms with windows, the sun by the hour
    planner @showroom-engine/planner            type:util     PlannerScene: editable room, drag and turn pieces, light by the hour, walk mode
  showroom-pages/
    shared/app-core   @showroom-pages/shared/app-core   type:shared   provideShowroomCore(): router, tectra theme from the brand, icons, store, tab titles
    shared/stage      @showroom-pages/shared/stage      type:shared   the 3D stage in Angular Three: shw-stage-scene with its studio, room, product, camera, hotspots and size
    shared/store      @showroom-pages/shared/store      type:shared   StoreService (store.json), CartService (localStorage), StageService (stage mode, catalog pictures), pricing and order text
    shared/ui         @showroom-pages/shared/ui         type:shared   site header with the cart badge, footer, product card
    features/home     @showroom-pages/home              type:feature  hero with the live product and colour picker, blocks from store.json
    features/shop     @showroom-pages/shop              type:feature  catalog with categories and sorting
    features/product  @showroom-pages/product           type:feature  product stage with hotspots, configurator, details, related products
    features/cart     @showroom-pages/cart              type:feature  cart drawer, three-step checkout that prepares the order message
    features/links    @showroom-pages/links             type:feature  link-in-bio page
    features/planner  @showroom-pages/planner           type:feature  /room: furnish a room with the shop's pieces, estimate, cart, saved plan, share link
    shell             @showroom-pages/shell             type:shell    layout (header, outlet, footer, cart, checkout, toasts) and lazy routes
```

## Data flow

1. `main.ts` fetches `content/store.json` and passes it to `provideShowroomCore`, which builds the tectra preset from `brand.primary` and `brand.surface`.
2. `StoreService` holds the config; `CartService` keeps lines in `localStorage`; `StageService` keeps the stage mode (studio or room) across pages and paints the catalog pictures.
3. The home hero, the product page and the link page each render their own `<ngt-canvas>` with `shw-stage-scene`; their routes provide `STAGE_PROVIDERS`, Angular Three's renderer. Product cards, cart lines, the planner and the home look blocks ask `StageService` for pictures, rendered off-screen in the picked colours.
4. A choice's `look` becomes recolour uniforms that ease towards their targets every frame, so colour changes fade instead of jumping.

## The stage

`shw-stage-scene` loads the model, keeps what is on the podium (the model on show and one leaving) and hands the settled model to its parts. Each part owns one thing: `shw-stage-studio` the gradient sky, shadow floor, podium, key light and studio HDRI; `shw-stage-room` the room at real size, whose assets load the first time room mode is on and stay for the scene's life; `shw-stage-product` one model growing in, shrinking away and easing its colours; `shw-stage-camera` the orbit controls, framing and hotspot focus; `shw-stage-hotspots` and `shw-stage-size` the dots and size labels over the canvas. The room's walls and floor are still built by a plain function, `buildRoom`.

`SnapshotStudio` stays an imperative class on purpose. It renders to a target and reads the pixels back for pages that have no canvas (the shop, the cart, the planner), so there is no live scene to describe in a template. `StageService` gets it from `createSnapshotStudio()`, which loads the class with a dynamic `import()` on the first picture, so neither the shop nor the 3D routes carry it before that.

## Dependency rules

- `type:app` → shell and shared; `type:shell` → features and shared; `type:feature` → shared and util; `type:shared` → shared and util; `type:util` → util.
- A feature never imports another feature. Code two features need goes into `shared`.

## Library rules

- One public barrel per library (`src/index.ts`).
- Components in `modules/<name>/` with `.ts`, `.html`, `.scss`; dialogs and drawers too.
- Types only in `types/*.interface.ts`, constants and tables in `data/*.data.ts`, pure helpers in `functions/*.function.ts`.
- Services are provided by the core provider, never `providedIn: 'root'` in page libraries.
- `inject()` in fields, signal inputs and outputs, `OnPush` everywhere.

## Checks

`npm run check` runs `scripts/check-structure.mjs`, ESLint (boundaries, Angular, Prettier) and the production build. CI runs the same on every push and pull request, and deploys `main`.

## The room

The room page loads its engine with a dynamic `import()` after the first render, so three.js and the app's code arrive only when you open it; pages import engine types with `import type`. Each engine extends `SceneHost` from `@showroom-engine/scene` and owns its canvas; the page attaches it, talks to it through plain methods and disposes it when you leave. Plans travel in the address after `#`, so sharing needs no server.
