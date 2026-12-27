// One browser tab each. `theme` picks the look of the page.
// Pictures live in assets/work: phone screens are 640 x 1385, laptop screens 1080 x 720 (set `laptop: true`).
export const projects = [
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
    name: "Candy Blast",
    theme: "candy",
    icon: "heart",
    color: "#ff9d1f",
    url: "https://candyblast-official-site.vercel.app/",
    link: "Visit the Candy Blast site",
    tools: ["JavaScript", "Capacitor", "Vercel"],
    facts: [
      ["20", "designed levels"],
      ["4", "colourful worlds"],
      ["Offline", "play works too"],
    ],
    title: "A world behind\nevery match.",
    intro: "A match-3 game for phones, and the site that presents it.",
    tour: {
      title: "The site,\nin your pocket.",
      screens: [
        ["Home", "candy-p1", "The page opens on the first world."],
        ["The game", "candy-p2", "Match three candies, then look for the special combinations."],
        ["How to play", "candy-p4", "Three short steps, and you know the rules."],
      ],
    },
    pick: {
      title: "Four worlds.\nPick one.",
      text: "Every chapter changes the scenery as you move along the path.",
      tiles: [
        ["Meadow", "candy-w1"],
        ["Mintwood", "candy-w2"],
        ["Peaks", "candy-w3"],
        ["Harbour", "candy-w4"],
      ],
    },
    stories: [
      [
        "Coming to\nphones.",
        "The Android and iOS versions are built with Capacitor. The store release is still ahead.",
        "candy-p5",
      ],
    ],
    prints: {
      title: "One path\nthrough it all.",
      text: "The site follows the game: you scroll through the same worlds you will play in.",
      list: [
        ["candy-1", "The home page"],
        ["candy-2", "Choosing a world"],
      ],
    },
    fine: ["You can play as a guest.", "Progress stays on your device. Sign in to carry it to another one."],
  },
  {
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
