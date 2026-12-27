# anm-portfolio

An interactive 3D desk portfolio. The laptop opens to projects, the folder to experience, the note to tools, the phone to links, and the ID card flips over.

## Change it

- `src/content.js`: name, bio, papers, tools, links, ID card
- `src/projects.js`: one browser tab per project; entries marked `sample: true` are still the template's
- `assets/`: pictures, such as `photo` (polaroid), `lid` (laptop stickers) and `lanyard`
- After changing words, run `npm run text` to refresh the plain-text version in `index.html`

## Run it

```bash
npm run dev
```

Then open http://localhost:8080. There is no build step.

## Credit

Based on the desk portfolio by [Ranee Mikaella Gutierrez](https://rmikaella.vercel.app), used with permission.
