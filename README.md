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

The room uses ready-made models and textures from [Poly Haven](https://polyhaven.com), all [CC0](https://polyhaven.com/license): Decorative Book Set 01, Potted Plant 04, Binder Notebook, Wall Clock, Round Spectacles, Postcard Set 01, European Walnut Veneer 04 and Painted Plaster Wall.

The PC, monitor, mouse, lamp and pencils are models from Sketchfab, taken from the Objaverse set, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They were made lighter, recoloured in places and rearranged:

- [Monster Gaming PC](https://sketchfab.com/3d-models/903653f86f9b4e16a4446e0afa476c56) by SpeedVenom
- [Wide Monitor Model 1](https://sketchfab.com/3d-models/0178dfc498eb4593891a491fa2469ede) by Naudaff3D
- [Computer mouse.](https://sketchfab.com/3d-models/4a6e2b1cf5d54ed5b97da093ed1e74a4) by kubassa
- [Simple table lamp](https://sketchfab.com/3d-models/0a46feae77af42c3b37c149b11d35c6a) by ivanrastaman064
- [Pens with Pencil holder - desk props](https://sketchfab.com/3d-models/1f33e40c27fe451e9efda612c69010ae) by janexx
