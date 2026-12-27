# anm-portfolio

An interactive 3D desk portfolio. The laptop opens to projects, the folder to experience, the note to tools, the phone to links, and the ID card flips over.

## Change it

- `src/content.js`: name, bio, papers, tools, links, ID card
- `src/projects.js`: one browser tab per project (`hidden: true` keeps one out of sight)
- `assets/`: pictures, such as `photo` (polaroid), `lid` (laptop stickers) and `lanyard`
- `src/room.js`: the room around the desk (wall, monitor, PC, lamp, books and so on)
- After changing words, run `npm run text` to refresh the plain-text version in `index.html`

## Run it

```bash
npm run dev
```

Then open http://localhost:8080. There is no build step.

## Credit

Based on the desk portfolio by [Ranee Mikaella Gutierrez](https://rmikaella.vercel.app), used with permission.

The room uses ready-made models and textures from [Poly Haven](https://polyhaven.com), all [CC0](https://polyhaven.com/license): Desk Lamp Arm 01, Decorative Book Set 01, Potted Plant 04, Binder Notebook, Stationery Supplies, Circuit Board, Gamepad, Wall Clock, Round Spectacles, Postcard Set 01, European Walnut Veneer 04 and Painted Plaster Wall.
