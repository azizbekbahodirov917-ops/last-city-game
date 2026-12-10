# LAST CITY

A small, fully playable third-person 3D survival game built with Three.js and Vite. You are the last runner in a ruined city: scavenge supplies, fight the infected, keep your hunger and thirst up, repair a radio, and reach the signal mast.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build` and serve it with `npm run preview`.

## How to play

- **WASD / arrow keys** — move; **Shift** — sprint.
- **Drag the mouse** — orbit the follow camera; **mouse wheel** — zoom.
- **F** or **Space** — melee attack the nearest infected.
- **E** — scavenge a nearby supply or activate the signal mast.
- **1 / 2 / 3** — use water, rations, or a medkit.
- Collect **5 scrap**, survive until **day 3**, then reach the blue signal mast in the northeast and press **E** to escape.

The city, buildings, survivor, infected, supplies, cars, and beacon are rendered from Three.js geometry. No model downloads are required; the menu background and typefaces use remote web assets when available.
