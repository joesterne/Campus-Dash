# Campus-Dash
Random thing I made


[Deploy on Render](https://dashboard.render.com/blueprints)

Race across South Hill collecting stars in a 90-second round. This unofficial 3D browser game supports up to eight players in one shared room.

## Run locally

Use Node.js 22.12 or newer. Run these commands from the repository root.

```sh
npm --prefix source install
npm --prefix source test
npm --prefix source run build
node server.cjs
```

Open [the game](http://localhost:4173/). The build also produces a self-contained Campus Dash.html for offline play. Move with WASD, press Shift to sprint and Space to jump. Drag to turn. Press M to open the map.

## Host multiplayer

Connect this repository as a [Render Blueprint](https://dashboard.render.com/blueprints). The included render.yaml runs the WebSocket server and game on one service. Keep a single instance because scores and players live in memory. Anyone with the service URL can join. A restart clears the match.

[Controls, campus data attribution and license details](README.txt)
