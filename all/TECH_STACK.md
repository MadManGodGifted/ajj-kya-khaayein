# Aaj Kya Khaayein? --- Recommended Tech Stack

**Decision:** Build the game as a lightweight browser-based 2D game
using **React + TypeScript + Vite + Phaser 4**.

This stack separates the interface, game rendering, and gameplay rules
so three developers can work in parallel without tightly coupling their
code.

## 1. Stack at a glance

  -----------------------------------------------------------------------
  Area                    Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Language                TypeScript (strict      Shared types, safer
                          mode)                   interfaces, fewer
                                                  integration mistakes

  App/UI                  React                   Menus, HUD, inventory,
                                                  dialogs, settings and
                                                  other DOM-based UI

  Build/dev server        Vite                    Fast local development,
                                                  HMR and production
                                                  builds

  2D game runtime         Phaser 4.3.0            Canvas rendering,
                                                  scenes, sprites,
                                                  animations, input and
                                                  audio

  UI styling              Tailwind CSS 4 + plain  Fast styling and custom
                          CSS where needed        pixel-art UI details

  Shared app state        Zustand                 Small shared store
                                                  connecting React UI and
                                                  the Phaser runtime

  Gameplay logic          Plain TypeScript        Cooking, economy,
                          modules                 hunger, survival and
                                                  day progression

  Unit testing            Vitest                  Test gameplay rules and
                                                  utility functions
                                                  without launching the
                                                  game

  Code quality            ESLint + Prettier       Consistent code and
                                                  early detection of
                                                  mistakes

  Version control         Git + GitHub            Feature branches, pull
                                                  requests and code
                                                  review

  Pixel-art authoring     Aseprite or LibreSprite Characters, food,
                                                  ingredients and sprite
                                                  sheets
  -----------------------------------------------------------------------

**Use Phaser 4, not Phaser 3, for a new project.** Phaser 4 is the
current major line; pin the project to a tested 4.x version rather than
allowing an uncontrolled major-version change. This document uses 4.3.0
as the starting version.

## 2. Architecture

Keep three concerns separate:

``` text
React UI
  Menus, HUD, inventory, buttons, dialogs
       |
       | reads state / dispatches player actions
       v
Zustand game store
  Shared state and action boundary
       |
       +----------------------+
       |                      |
       v                      v
Pure TypeScript engine     Phaser 4 runtime
  Game rules                 Canvas, scenes,
  Cooking                    sprites, animations,
  Economy                    game-world input
  Hunger / survival
  Day progression
```

### Important boundaries

-   **React owns the interface.** It should not implement cooking
    formulas, hunger calculations or survival rules.
-   **Phaser owns the game world.** Use it for canvas-based scenes,
    sprites, animation, game-world interactions and audio.
-   **The engine owns the rules.** Keep gameplay calculations in plain
    TypeScript functions that do not import React, Phaser or Zustand.
-   **Zustand is the bridge.** It exposes the current game state and
    actions to React and Phaser. Keep the actual rules outside the
    store.
-   **Shared types are the contract.** Both UI and engine must import
    the same state and action types from `src/shared/`.

Do not build every screen in Phaser. A DOM-based React interface is
easier to style and maintain; use Phaser where a canvas game world or
sprite animation is actually useful.

## 3. Suggested project structure

``` text
src/
├── app/
│   ├── App.tsx
│   └── main.tsx
│
├── ui/
│   ├── components/
│   ├── screens/
│   └── styles/
│
├── game/
│   ├── phaser/
│   │   ├── GameCanvas.tsx
│   │   ├── createGame.ts
│   │   └── scenes/
│   └── systems/
│       ├── cooking.ts
│       ├── economy.ts
│       ├── hunger.ts
│       ├── survival.ts
│       └── dayCycle.ts
│
├── state/
│   └── gameStore.ts
│
├── data/
│   ├── ingredients.ts
│   ├── recipes.ts
│   └── names.ts
│
├── assets/
│   ├── characters/
│   ├── food/
│   ├── ingredients/
│   ├── ui/
│   └── audio/
│
├── shared/
│   ├── gameTypes.ts
│   ├── gameConfig.ts
│   └── events.ts
│
└── tests/
    ├── cooking.test.ts
    ├── economy.test.ts
    └── survival.test.ts
```

Keep source art files (for example `.aseprite`) organised separately
from exported runtime assets if the repository becomes large. Commit the
exported PNG sprite sheets and atlas metadata needed by the game.

## 4. Responsibilities for the three developers

### Developer 1 --- UI

Owns: - React screens, menus, HUD, inventory and dialogs. - Tailwind/CSS
styling and responsive layout. - UI components and accessibility basics.

Must: - Read game state through the agreed store selectors. - Call
agreed actions instead of changing gameplay values directly. - Never
duplicate game rules in UI components. - Use placeholder data until the
engine/store contract is ready.

### Developer 2 --- Game engine and gameplay

Owns: - Pure TypeScript gameplay systems. - Phaser scenes, canvas setup,
sprites and game-world interactions. - Cooking, economy, hunger,
survival and day progression. - Unit tests for gameplay rules.

Must: - Keep gameplay rules independent of React and Phaser. - Follow
the shared types and action signatures. - Return predictable state
changes; avoid hidden mutations. - Provide small mock/test scenarios so
the UI can integrate before all mechanics are complete.

### Developer 3 --- Assets, data and integration

Owns: - Pixel-art asset production/export and asset naming. -
Ingredient, recipe, character-name and configuration data. - Asset
manifests and sprite-sheet/atlas organisation. - Integration checks,
smoke testing and pull-request review support.

Must: - Follow a shared sprite size, palette and naming convention. -
Export assets in formats Phaser can load directly (typically PNG plus
atlas JSON where appropriate). - Keep content data separate from
gameplay calculations. - Coordinate changes to shared types with the
other developers.

**Team rule:** Every developer can help review and test, but only one
person should own a given file or module. Shared files such as
`gameTypes.ts`, `gameConfig.ts` and `gameStore.ts` must be changed
through coordination and pull requests.

## 5. State and integration contract

Agree on the state shape and action signatures before parallel
implementation starts.

Example starting point (adjust it to the final game design):

``` ts
// src/shared/gameTypes.ts

export interface GameState {
  day: number;
  player: {
    name: string;
    hunger: number;
    health: number;
  };
  economy: {
    money: number;
  };
  inventory: Ingredient[];
  kitchen: {
    selectedIngredients: string[];
    cookedMeal: Meal | null;
  };
  status: {
    gameOver: boolean;
    gameWon: boolean;
  };
}

export interface Ingredient {
  id: string;
  name: string;
  price: number;
}

export interface Meal {
  id: string;
  name: string;
  hungerRestored: number;
}
```

Example action contract:

``` ts
buyIngredient(ingredientId: string): void;
selectIngredient(ingredientId: string): void;
cookMeal(): void;
advanceDay(): void;
```

The exact signatures can evolve, but changes must be agreed upon and
committed by the team. Do not let the UI and engine independently invent
their own state structures.

## 6. Initial setup

Use a current supported Node.js LTS release. Vite's current guide lists
its minimum supported Node versions; check it if your local environment
is older.

``` bash
npm create vite@latest aaj-kya-khaayein -- --template react-ts
cd aaj-kya-khaayein

npm install
npm install phaser zustand
npm install -D tailwindcss @tailwindcss/vite vitest eslint prettier
```

Configure Tailwind using its Vite plugin and import Tailwind in the main
CSS file:

``` ts
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

``` css
/* src/index.css */
@import "tailwindcss";
```

Add scripts to `package.json` as appropriate for the installed tooling:

``` json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run",
    "lint": "eslint .",
    "format": "prettier --write ."
  }
}
```

The exact ESLint configuration depends on the current Vite template.
Keep the generated React/TypeScript configuration and extend it rather
than replacing it blindly.

## 7. Pixel-art and rendering rules

-   Choose a consistent logical game resolution early (for example,
    320×180 or 480×270) and scale it to the browser window.
-   Use nearest-neighbour scaling; avoid blurry interpolation for pixel
    art.
-   Keep sprite dimensions, anchor points, animation frame sizes and
    palette rules documented.
-   Export transparent PNGs or sprite sheets; use atlas metadata when it
    makes asset loading easier.
-   Avoid resizing individual pixel-art assets to arbitrary fractional
    dimensions.
-   Test the game at the actual target aspect ratios and on
    lower-powered devices.

Use Aseprite if the team has it; LibreSprite is a viable
free/open-source alternative. Tiled is optional---only add it if the
game needs tile-based maps or room layouts.

## 8. What not to add yet

For the first playable version, avoid unnecessary infrastructure:

-   No backend or database unless online accounts, multiplayer or cloud
    saves are required.
-   No Redux; Zustand is enough for this scale.
-   No physics plugin unless the gameplay actually needs physics.
-   No routing library unless the game has multiple URL-addressable
    pages.
-   No UI component library if the visual direction needs custom
    pixel-art styling.
-   No elaborate entity-component-system architecture for a small
    survival game.

For local save/load, start with browser `localStorage` behind a small
save adapter. If cloud saves or accounts become necessary later,
evaluate a backend then.

## 9. Git and collaboration rules

1.  Protect `main`; do not let everyone push directly to it.
2.  Each developer works on a feature branch, for example
    `feature/ui-inventory`, `feature/cooking-engine` or
    `feature/character-assets`.
3.  Pull the latest `main` before starting and before opening a pull
    request.
4.  Open a pull request for each coherent feature; at least one teammate
    reviews it.
5.  Keep commits focused and descriptive.
6.  Do not commit generated folders such as `node_modules/` or build
    output.
7.  Shared contract changes require explicit communication and a
    coordinated pull request.
8.  Merge small working increments instead of waiting for each developer
    to finish their entire assignment.

## 10. Definition of ready for integration

A feature is ready to merge when: - It follows the agreed folder and
naming conventions. - It uses shared types rather than duplicating
interfaces. - It passes `npm run lint`, `npm run test:run` and
`npm run build`. - It does not modify another developer's owned files
without coordination. - It includes a short note describing how the
other modules should use it.

## 11. Official references

-   [Phaser 4 documentation](https://www.phaser.io/oss/docs/)
-   [Phaser 4.3.0 release](https://phaser.io/download/release/v4.3.0)
-   [Vite guide](https://vite.dev/guide/)
-   [Tailwind CSS with
    Vite](https://tailwindcss.com/docs/installation/using-vite)
-   [React documentation](https://react.dev/)
-   [Zustand documentation](https://zustand.docs.pmnd.rs/)
-   [Vitest documentation](https://vitest.dev/)

------------------------------------------------------------------------

## Final decision

Use **React + TypeScript + Vite + Phaser 4.3.0 + Zustand + Tailwind CSS
4 + Vitest**.

Keep the gameplay rules in pure TypeScript, Phaser responsible for the
canvas game world, and React responsible for the interface. This gives
the team a lightweight setup, clear ownership and a clean integration
boundary without introducing a heavyweight game engine or unnecessary
backend.
