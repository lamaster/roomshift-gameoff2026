# Room Shift

Room Shift is a browser puzzle game made for **Game Off 2026**. Explore eight rooms of a Victorian house. In each room, rotate the layers to piece the interior back together, then solve its mechanical puzzle to claim the key and open the next door.

The release runs offline from a single `dist/index.html` file. It uses WebGPU when available and falls back to WebGL2. The development build also includes automatic room assembly and Harlequin match demonstrations.

## Build and test

| Command                 | Purpose                                                         |
| ----------------------- | --------------------------------------------------------------- |
| `npm run dev`           | Start the development server and rebuild the game on page load. |
| `npm run check`         | Check TypeScript types and run ESLint.                          |
| `npm run format`        | Format source files and configuration with Prettier.            |
| `npm run format:check`  | Check formatting.                                               |
| `npm run build`         | Build the standalone game in `dist/index.html`.                 |
| `npm run test:release`  | Test release controls and renderer selection in Chromium.       |
| `npm run test:campaign` | Play through all eight rooms in the debug build.                |

Set `CHROMIUM_PATH` to use a specific Chromium executable. The campaign test uses the software renderer by default. Set `CAMPAIGN_RENDERER` to `webgpu` or `webgl2` to test either graphics backend.
