# Screen Destroyer

Classic **pixel-eater / desktop-destroyer** entertainment, rebuilt as an **embeddable web widget** you can drop on any site.

Spawn ants, drop bombs, stamp space shapes, call meteors and black holes — keep going until the screen is black.

## Live

| | |
|--|--|
| **Demo** | https://screen-destroyer.vercel.app |
| **GitHub** | https://github.com/Julianfam/screen-destroyer |
| **Library (CDN)** | https://cdn.jsdelivr.net/gh/Julianfam/screen-destroyer@main/dist/screen-destroyer.js |

## Quick start (local)

Open `index.html` in a browser (double-click or serve the folder).

```bash
npx --yes serve .
```

Click **Launch Destroyer** and pick tools from the bottom toolbar.

## Embed on another site

```html
<script src="https://cdn.jsdelivr.net/gh/Julianfam/screen-destroyer@main/dist/screen-destroyer.js"></script>
<script>
  // A) Floating launcher button
  ScreenDestroyer.mountButton({
    label: "💥 Destroy Screen",
    position: "bottom-right", // bottom-left | top-right | top-left
  });

  // B) Your own button
  document.getElementById("fun").addEventListener("click", () => {
    ScreenDestroyer.launch({
      startTool: "ants",
      sound: true,
      onVictory: () => console.log("screen is gone"),
      onExit: () => console.log("exited"),
    });
  });
</script>
```

### API

| Method | Description |
|--------|-------------|
| `ScreenDestroyer.launch(options?)` | Open full-screen destroyer overlay |
| `ScreenDestroyer.exit()` | Close overlay |
| `ScreenDestroyer.isActive()` | `true` while running |
| `ScreenDestroyer.setTool(id)` | Switch tool by id |
| `ScreenDestroyer.getProgress()` | `0..1` blackened estimate |
| `ScreenDestroyer.mountButton(options?)` | Inject a floating launch button |
| `ScreenDestroyer.tools` | List of tools `{ id, name, icon, hotkey }` |

### Launch options

```js
{
  sound: true,          // tiny Web Audio beeps
  startTool: "ants",   // tool id
  showHints: true,
  zIndex: 2147483000,
  onVictory: () => {},
  onExit: () => {},
}
```

## Arsenal (18 tools)

| Tool | What it does |
|------|----------------|
| Eraser | Freehand black brush |
| Ants | Crawling pixel eaters |
| Bomb | Fuse + circular blast |
| Stamp | Cycles star / planet / skull / UFO / rocket / asteroid / moon / crosshair |
| Machine Gun | Rapid hole spray |
| Laser | Drag a burning beam |
| Flamethrower | Cone of soft fire |
| Meteor | Falls from the sky, crater on impact |
| Black Hole | Spiral that swallows pixels |
| Nuke | Long fuse, huge blast |
| Plasma | Expanding energy blob |
| Chainsaw | Wide jagged cut |
| Hammer | Crack + smash |
| Comet | Diagonal trail + impact |
| Alien Swarm | Fast green eaters |
| Orbital Beam | Satellite laser from above |
| Pixel Worm | Long trailing eater |
| Shockwave | Expanding ring |

**Keys:** tool hotkeys shown in the toolbar · `[` / `]` brush size · `Esc` exit

## How it works

- Transparent full-screen canvas sits above the page.
- Tools paint black (and live agents keep eating).
- The real page shows through until covered — no screenshot library required.
- Progress is estimated on a coarse grid (~97% triggers victory).

## License

Use freely for entertainment embeds. Have fun destroying responsibly.
