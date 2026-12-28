# anm-portfolio

An interactive 3D desk portfolio. The laptop opens to projects, the folder to experience, the note to tools, the phone to links, and the ID card flips over.

## Change it

- `src/content.js`: name, bio, papers, tools, links, ID card
- `src/projects.js`: one browser tab per project (`hidden: true` keeps one out of sight)
- `assets/`: pictures, such as `photo` (polaroid), `lid` (laptop stickers) and `lanyard`
- `src/room.js`: the room around the desk (wall, monitor, PC, lamp, books and so on)
- `WALLS` in `src/windows.js`: the wallpapers of the big monitor; the first one is the default, and one with an `.mp4` moves
- `src/windows.js`: the desktop on the big monitor (`PASSWORD` and `HINT` are at the top); its icons are in `src/windows-icons.js`
- `BULB` in `src/room.js`: how strong and how warm the desk lamp is
- `LED` in `src/room.js`: how strong the PC's coloured lights are and how fast the colour travels (`turn`, in seconds)
- `coasters` and `KIT` in `src/desk.js`: the coasters under the drink, and what lies in the pouch
- After changing words, run `npm run text` to refresh the plain-text version in `index.html`

## Run it

```bash
npm run dev
```

Then open http://localhost:8080. There is no build step.

## Credit

Based on the desk portfolio by [Ranee Mikaella Gutierrez](https://rmikaella.vercel.app), used with permission.

The room uses ready-made models and textures from [Poly Haven](https://polyhaven.com), all [CC0](https://polyhaven.com/license): Decorative Book Set 01, Potted Plant 04, Binder Notebook, Round Spectacles, Postcard Set 01, European Walnut Veneer 04 and Painted Plaster Wall.

The PC, monitor, mouse, lamp and pencils are models from Sketchfab, taken from the Objaverse set, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They were made lighter, recoloured in places and rearranged:

- [Monster Gaming PC](https://sketchfab.com/3d-models/903653f86f9b4e16a4446e0afa476c56) by SpeedVenom
- [Wide Monitor Model 1](https://sketchfab.com/3d-models/0178dfc498eb4593891a491fa2469ede) by Naudaff3D
- [Computer mouse.](https://sketchfab.com/3d-models/4a6e2b1cf5d54ed5b97da093ed1e74a4) by kubassa
- [Simple table lamp](https://sketchfab.com/3d-models/0a46feae77af42c3b37c149b11d35c6a) by ivanrastaman064
- [Pens with Pencil holder - desk props](https://sketchfab.com/3d-models/1f33e40c27fe451e9efda612c69010ae) by janexx

The key charms, the things in the pouch and two of the coasters come from the same set and the same licence. They were made lighter, posed and rearranged, and the loose flame beside the cat was left out:

- [Cute Cat Model](https://sketchfab.com/3d-models/62b9adea5c7b4e31bb016a902b07fe5c) by squgily3d
- [( FREE ) Rubik's cube 3D](https://sketchfab.com/3d-models/14bec82dd641417aa4b6a28d317ac18b) by 3Duae
- [Raspberry Pi Pico](https://sketchfab.com/3d-models/79aba8c863a14b4682e34e241f2159d2) by abdoubouam
- [USB Stick](https://sketchfab.com/3d-models/b9de9f354d3b4f9eb217ad9e67c3020f) by vaxeon
- [Air Pods Pro](https://sketchfab.com/3d-models/40b434f607e24f52925dc27877751f1a) by bashoot
- [Key & Keychain](https://sketchfab.com/3d-models/a552734ef6834a74b3084a89c6dab17d) by tonken
- [Cork Coaster](https://sketchfab.com/3d-models/8a3dd816ff1c42cbb5090f5f26adce69) by soloconart
- [7" Vinyl Record](https://sketchfab.com/3d-models/a3b32c49a1044b59a8ee2a0bdb9fd4df) by AleixoAlonso

The other coasters use Terrazzo Tiles, Patterned Slate Tiles and Brown Leather from Poly Haven (CC0). The metal charm is the alien monster from [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT). The picture stickers on the laptop (coffee cup, raccoon, computer guy, DJ, the three portraits, the office table and the tired computer) come from [Openclipart](https://openclipart.org), where they are shared as CC0. The lettering on the other stickers is set in Rubik Wet Paint, Bungee, Rock Salt, Press Start 2P, RocknRoll One and Bangers (OFL). The GitHub and Apple marks belong to their owners.

The desktop on the monitor is drawn for this portfolio and is not made by or connected with Microsoft. It uses [Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons) and [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT), [Devicon](https://devicon.dev), [vscode-icons](https://github.com/vscode-icons/vscode-icons) and [Flat Color Icons](https://github.com/icons8/flat-color-icons) (MIT), [SVG Logos](https://github.com/gilbarbara/logos) (CC0) and the Selawik font (OFL). The anime wallpapers (`assets/wall_*`) were picked by the owner of this site; they belong to their artists and publishers and are not free to reuse. The landscapes are parts of Poly Haven panoramas (CC0): Table Mountain 1, Clarens Night 02 and Venice Sunset. Logos belong to their owners.
