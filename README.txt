CAMPUS DASH   /   ITHACA COLLEGE

Race across a stylized South Hill campus. The runner with the most stars after 90 seconds wins. This unofficial game uses mapped campus footprints and walking routes at approximately one game unit per meter. Building heights and facades, access points, vegetation, path widths and the playable boundary are approximations. The terrain is smoothed. Check the college's own map for navigation.

PLAY TOGETHER
On a Mac, double-click Start Multiplayer.command. Leave its Terminal window open. On any computer with Node.js 20+ you can also run "node server.cjs" from the game folder, then open http://localhost:4173/ in a WebGL 2 browser. No package installation is needed.

Use Invite to copy the address for friends on the same network. Only the host needs the game files. Keep the HTML, launcher and server together. On networks that block connections between devices, test by opening the game in two browser tabs. If the host uses multiple network adapters, use the host's Wi-Fi IP and port 4173.

Up to eight people can join. Computer runners fill the field to four. Invite friends before moving to start together. A player who joins mid-round starts with zero stars. The next round resets everyone after nine seconds. Opening settings does not pause the round.

This is a local server with one shared game. Anyone who can reach the port can play. Use a trusted network. Press Control-C in the host Terminal to stop it.

SOLO
Open Campus Dash.html directly in your browser to race the computer runners offline.

ITHACA MAP
Press M or tap the minimap to see the campus. Drag to pan and use the plus and minus buttons to zoom. All grounds fits the whole map. The blue dot is you. Choose one of 25 destinations and press Go to travel. During a round, you can travel once every 10 seconds. The clock continues with the map open.

VEHICLES AND FREE ROAM
Press V or tap the vehicle button to cycle between a car, scooter and walking. W and S accelerate and reverse, A and D steer, Space brakes, and Shift increases road speed. On a phone use the stick. Cars need clearance. Choose Free roam to explore without scoring or returning to campus after a race. Switching modes resets your score.

CONTROLS
W A S D to move. Shift to sprint. Space to jump.
Drag the scene or use the left and right arrows to turn. Escape opens settings.
On a touchscreen, drag the stick to move, pull it to the edge to sprint, swipe the view to turn, and tap Jump.
The settings button changes your name, jacket color, and sound.
Gold dots on the map mark stars. They return after 16 seconds. Cyan pads boost your speed for two seconds. You can run through the fountains.

CAMPUS DATA
Map data © OpenStreetMap contributors, available under the Open Database License (ODbL) 1.0.
https://www.openstreetmap.org/copyright
https://opendatacommons.org/licenses/odbl/1-0/
The derived campus database in source/grounds.json, streets.json, blocks*.json and grades*.json is distributed under ODbL 1.0 in Campus Dash.zip. Coordinates use a local east/south grid in meters relative to 42.4215° N, 76.4975° W. The playable elevation grid in grades0.json through grades2.json uses 10 m spacing, starting at (-2000,-3000) with 501 columns. The original campus data retains a finer grid. Values are twentieths of a meter relative to 280 m.
USGS 3D Elevation Program (3DEP) bare-earth elevation, resampled and smoothed for this game.
https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer

CAMPUS REFERENCES
Ithaca College self-guided tour
https://www.ithaca.edu/admission/visit-ithaca-college/self-guided-tour
Ithaca College campus map
https://www.ithaca.edu/sites/default/files/2024-02/ithaca_college_campus_map_0.pdf

Three.js, ws, Outfit and Barlow licenses are embedded in the game files.
