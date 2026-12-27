// One browser tab each. `theme` picks the look of the page.
// Pictures live in assets/work: phone screens are 640 x 1385, laptop screens 1080 x 720 (set `laptop: true`).
// `site` puts the real website in the tab instead of a page about it. `live: true` loads it on the laptop screen; leave it
// false for a site that forbids being shown inside another page. `wide` and `tall` are its pictures (how many, height of the last).
// `hidden: true` keeps an entry in the file without showing it.
const all = [
  {
    name: "Mirror",
    theme: "mirror",
    icon: "mic",
    color: "#17181a",
    url: "https://mirroraii.vercel.app",
    link: "Try mirroraii.vercel.app",
    tools: ["React", "TypeScript", "Vite", "Tailwind CSS", "Python", "MediaPipe"],
    facts: [
      ["48", "sentences to practise"],
      ["UZ + RU", "speakers it is made for"],
      ["0", "recordings kept on a server"],
    ],
    title: "See which syllable\nwent wrong.",
    intro: "Mandarin pronunciation practice that shows your tones.",
    tour: {
      title: "Say it once.\nFix one thing.",
      screens: [
        ["Practice", "mirror-p1", "Every syllable shows the tone it should have. Tap the circle and speak."],
        ["Sentences", "mirror-p2", "48 everyday sentences, or you can write your own."],
        ["Lips", "mirror-p3", "A model mouth moves next to your camera, one slow syllable at a time."],
      ],
    },
    tones: {
      title: "One syllable,\nfour meanings.",
      text: "Mandarin changes the meaning with the pitch of your voice. Mirror draws that pitch, so you can see it as well as hear it.",
      // character, pinyin, meaning, pitch from 1 (low) to 5 (high)
      list: [
        ["妈", "mā", "mother", [5, 5, 5]],
        ["麻", "má", "hemp", [3, 3.7, 5]],
        ["马", "mǎ", "horse", [2.2, 1.2, 1.3, 4]],
        ["骂", "mà", "to scold", [5, 3.6, 1]],
      ],
    },
    stories: [
      [
        "The part you\ncan\u2019t see.",
        "The tongue is drawn from the side for every sound, and MediaPipe follows your lips to compare them with the model.",
        "mirror-p4",
      ],
      [
        "Hard syllables\ncome back.",
        "The ones you find difficult are kept on your own device and return until they stay right.",
        "mirror-p5",
      ],
    ],
    prints: {
      title: "Like ink\non paper.",
      text: "The tones are drawn as brush strokes, so the page stays almost black and white.",
      list: [
        ["mirror-1", "Reading a sentence"],
        ["mirror-2", "Practising the lips"],
      ],
    },
    fine: [
      "Your own voice, set right.",
      "After a try you can hear your recording with the wrong tone corrected. Then you say only that syllable again.",
    ],
  },
  {
    name: "Candy Blast",
    theme: "candy",
    icon: "heart",
    color: "#ff9d1f",
    url: "https://candyblast-official-site.vercel.app/",
    link: "Open the site",
    tools: ["JavaScript", "Vercel"],
    intro: "The website of my match-3 game.",
    site: { name: "candy", live: true, wide: [10, 1.0], tall: [10, 0.0886] },
  },
  {
    name: "The Butterfly Challenge",
    tab: "Butterfly",
    theme: "fly",
    icon: "butterfly",
    color: "#0f9a92",
    url: "https://www.butterflychallenge.net/",
    link: "Open the site",
    tools: ["React", "TypeScript", "Vite", "Supabase", "Vercel"],
    intro: "A mental health campaign for the One Humanity Foundation.",
    site: { name: "fly", live: true, wide: [17, 0.8434], tall: [10, 1.0] },
  },
  {
    name: "The Maze Runner",
    tab: "Maze Runner",
    theme: "maze",
    icon: "maze",
    color: "#4f8f3f",
    url: "https://saidislomsaidazimovv.github.io/Labyrinth/",
    link: "Open the site",
    tools: ["React", "TypeScript", "Three.js", "Tailwind CSS", "Vite"],
    intro: "A fan site about the three films.",
    site: { name: "maze", live: true, wide: [16, 1.0], tall: [10, 1.0] },
  },
  {
    name: "Spiral",
    theme: "spiral",
    icon: "planet",
    color: "#5b4bd0",
    url: "https://anm-nu.vercel.app/",
    link: "Open the site",
    tools: ["Next.js", "TypeScript", "Three.js", "GSAP", "Tailwind CSS"],
    intro: "A studio website set in the solar system.",
    site: { name: "spiral", live: true, wide: [10, 0.6472], tall: [10, 1.0] },
  },
  {
    name: "Vizionize AI",
    tab: "Vizionize",
    theme: "viz",
    icon: "glasses",
    color: "#1b9c78",
    url: "https://shaggy-darlings-165755.framer.app/",
    link: "Open the site",
    tools: ["Framer", "Stripe"],
    intro: "A product page for a smart glasses cleaner.",
    site: { name: "viz", live: true, wide: [20, 0.1155], tall: [10, 1.0] },
  },
  {
    hidden: true,
    name: "Agent Office 3D",
    tab: "Agent Office",
    theme: "office",
    laptop: true,
    icon: "office",
    color: "#6b46d8",
    url: "https://github.com/SaidislomSaidazimovv/agent-office",
    link: "See the code on GitHub",
    tools: ["React", "TypeScript", "Three.js", "Vite", "VS Code API"],
    facts: [
      ["60", "agents get a desk"],
      ["9", "languages"],
      ["MIT", "open source"],
    ],
    title: "Your agents,\nat their desks.",
    intro: "A VS Code extension that turns Claude Code sessions into a 3D office.",
    tour: {
      title: "A whole floor\nto watch.",
      screens: [
        ["By day", "office-1", "Every session is a character that sits down and types while it works."],
        ["By night", "office-2", "The light follows your clock. After dark the lamps and monitors glow."],
        ["Walk in", "office-3", "Switch to first person and walk around with WASD and the mouse."],
      ],
    },
    stories: [
      [
        "It tells you\nwho needs you.",
        "A bubble appears when an agent is waiting for a permission. Two agents editing the same file light up as a conflict.",
        "office-4",
      ],
    ],
    says: [
      ["It watches. It never runs.", "It reads the session files on your computer. There is no API key, and nothing leaves your machine."],
      ["You can move the furniture.", "Nine office styles, and an editor to place desks and recolour the floor and walls."],
    ],
    fine: [
      "Inspired by Pixel Agents.",
      "The idea of an office for agents comes from that project. I built mine from scratch in 3D.",
    ],
  },
  {
    hidden: true,
    name: "The Backrooms",
    tab: "Backrooms",
    theme: "back",
    laptop: true,
    icon: "tape",
    color: "#a8902c",
    url: "https://backroom-gme.vercel.app/",
    link: "Press play, if you dare",
    tools: ["React", "Three.js", "Vite"],
    facts: [
      ["1996", "says the tape"],
      ["Level 0", "is where you wake up"],
      ["1", "exit door"],
    ],
    title: "Find the exit.\nIt hears you.",
    intro: "A found-footage horror page with a playable maze inside.",
    tour: {
      title: "Press play.\nThen scroll.",
      screens: [
        ["The tape", "back-1", "Your torch lights the wallpaper while the old camera keeps recording."],
        ["The files", "back-2", "The story opens piece by piece as you go deeper."],
        ["The way in", "back-3", "At the end, the page asks if you could find the exit."],
      ],
    },
    stories: [
      [
        "Then it\nturns into a game.",
        "Walk with WASD and look around with the mouse. Follow the sound to the exit, and keep the light on whatever is in there with you.",
        "back-4",
      ],
    ],
    says: [
      ["Every sound is made in code.", "The hum, the steps, the breathing and the heartbeat come from Web Audio."],
      ["It works on a phone, too.", "The left half of the screen moves you and the right half looks around."],
    ],
    fine: ["Best with headphones.", "You can turn off the torch or the hum at any time."],
  },
  {
    hidden: true,
    name: "Hotspot",
    theme: "hotspot",
    laptop: true,
    icon: "bug",
    color: "#f0642a",
    url: "https://github.com/SaidislomSaidazimovv/bugHotspotExtension",
    link: "See the code on GitHub",
    tools: ["TypeScript", "VS Code API", "Git"],
    facts: [
      ["6", "signals from history"],
      ["100%", "offline"],
      ["Free", "and MIT licensed"],
    ],
    title: "Bugs hide\nin patterns.",
    intro: "A VS Code extension that ranks the files most likely to hide bugs.",
    tour: {
      title: "Ranked,\nand explained.",
      screens: [
        ["In the code", "hotspot-1", "Deep or long blocks get a marker, a tint and a reason."],
        ["Top files", "hotspot-2", "The riskiest files in the project, one click away."],
        ["Why", "hotspot-3", "Point at a file to see which signals raised its score."],
      ],
    },
    stories: [
      [
        "Files that\nmove together.",
        "It finds files that usually change in the same commit, so you don\u2019t forget the second one.",
        "hotspot-4",
      ],
    ],
    says: [
      ["It reads the Git history.", "How often a file changes, how recently, how much, and by how many people."],
      ["Everything stays on your computer.", "No account, and nothing is sent anywhere."],
    ],
    fine: [
      "A score is not a verdict.",
      "80 means among the riskiest files in this project, not an 80% chance of a bug. It also doesn\u2019t look for security problems.",
    ],
  },
];

export const projects = all.filter((p) => !p.hidden);
