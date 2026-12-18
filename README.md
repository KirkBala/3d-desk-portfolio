# 3d-desk-portfolio

interactive three.js recreation of my real desk, live at [kirkbala.ca](https://kirkbala.ca).

![3d desk preview](./assets/desk-preview.jpg)

## what's in it

- dual curved monitors with live 2d canvas desktops (file explorer, `about_me.txt`, `resume.md`, start menu, homelab launcher)
- clickable pc case that zooms in with projected callouts for the actual parts inside
- working minecraft torch that toggles warm room lighting
- custom lens post-processing pass, dark-room reflections, and on-demand rendering so it doesn't cook your gpu while idle

## stack

three.js · vanilla js · esbuild · blender (glb)

## build locally

```bash
cd src
npm install
node make-reference-rebuild.cjs
npx esbuild app-reference-rebuild.js --bundle --format=esm --outfile=bundle.js
```

## structure

```text
src/
├── make-reference-rebuild.cjs   # assembles modules and outputs html/js
├── reference-hardware.js        # desk, room lighting, monitors, pc tower, torch
├── reference-peripherals.js     # keyboard, mouse, rgb mousepad, notebook
├── reference-monitor-ui.js      # monitor desktop ui and raycast click handling
├── reference-portfolio-ui.js    # file explorer, notepad, and resume.md windows
├── reference-pc-inspector.js    # 3d-to-2d hardware callout labels
├── reference-lens.js            # post-processing lens and hover halo pass
└── portfolio-projects.json      # project entries shown inside monitor 2
```

large `.glb` models and textures are served directly from the host instead of tracked in git.
