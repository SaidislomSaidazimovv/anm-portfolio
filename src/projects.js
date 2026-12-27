// One browser tab each. `theme` picks the look of the page.
// Pictures live in assets/work: phone screens are 640 x 1385, laptop screens 1080 x 720 (set `laptop: true`).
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
    name: "Candy Blast",
    theme: "candy",
    icon: "heart",
    color: "#ff9d1f",
    url: "https://candy-blast-six.vercel.app/",
    link: "Play Candy Blast",
    tools: ["JavaScript", "Capacitor", "Supabase", "Vercel"],
    facts: [
      ["20", "handmade levels"],
      ["4", "colourful worlds"],
      ["Offline", "play works too"],
    ],
    title: "A world behind\nevery match.",
    intro: "A match-3 game made for phones.",
    tour: {
      title: "One more\nmove.",
      screens: [
        ["Home", "game-p5", "Rewards, a lucky spin and your scores are all one tap away."],
        ["The path", "game-p4", "Every level is a stop on the way through the four worlds."],
        ["A level", "game-p2", "Reach the goal before you run out of moves. Boosters help."],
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
      title: "It has its\nown site.",
      text: "I made a second website that introduces the game and its worlds.",
      list: [
        ["candy-1", "The home page"],
        ["candy-2", "Choosing a world"],
      ],
    },
    fine: ["You can play as a guest.", "Progress stays on your device. Sign in to carry it to another one."],
  },
  {
    name: "The Butterfly Challenge",
    tab: "Butterfly",
    theme: "fly",
    icon: "butterfly",
    color: "#0f9a92",
    url: "https://www.thebutterflychallenge.com/",
    link: "Visit thebutterflychallenge.com",
    tools: ["React", "TypeScript", "Vite", "Supabase", "Vercel"],
    facts: [
      ["60 sec", "to take part"],
      ["40+", "components"],
      ["501(c)(3)", "nonprofit"],
    ],
    title: "60 seconds. 3 names.\n24 hours.",
    intro: "A mental health campaign site for the One Humanity Foundation.",
    tour: {
      title: "Two hands.\nOne signal.",
      screens: [
        ["Home", "fly-p1", "The gesture and the challenge, on the first screen."],
        ["The sign", "fly-p2", "Three short steps teach the Butterfly Sign."],
        ["Highlights", "fly-p5", "Why it matters, told in a few cards."],
      ],
    },
    stories: [
      [
        "One becomes\nthree.",
        "You make the sign, send the message and pass it on to three people. The page is built to be shared from friend to friend.",
        "fly-p4",
      ],
    ],
    prints: {
      title: "Two sites,\none message.",
      text: "There is a second site for the same campaign, at butterflychallenge.net.",
      list: [
        ["fly-1", "thebutterflychallenge.com"],
        ["fly-2", "butterflychallenge.net"],
      ],
    },
    fine: ["It is not therapy.", "It is a small gesture. Crisis support numbers stay on the page all the time."],
  },
  {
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
    name: "The Maze Runner",
    tab: "Maze Runner",
    theme: "maze",
    laptop: true,
    icon: "maze",
    color: "#4f8f3f",
    url: "https://saidislomsaidazimovv.github.io/Labyrinth/",
    link: "Enter the maze",
    tools: ["React", "TypeScript", "Three.js", "Tailwind CSS", "Vite"],
    facts: [
      ["3", "films"],
      ["8", "sections"],
      ["3D", "maze you can turn"],
    ],
    title: "Three films.\nOne wall.",
    intro: "An unofficial study of the Maze Runner films.",
    tour: {
      title: "The colours\nchange with the story.",
      screens: [
        ["The Maze", "maze-1", "Cement and decay, for the first film."],
        ["The Scorch", "maze-4", "Sand and rust, for the second."],
        ["The game", "maze-5", "A sketch of the survival game these films could be."],
      ],
    },
    stories: [
      [
        "A maze you\ncan turn.",
        "The film\u2019s maze is round, like a clock. I rebuilt it in 3D with three rings of walls, and you can make them shift.",
        "maze-3",
      ],
    ],
    says: [
      ["It says where things come from.", "When a detail is from the books and not the films, the page tells you."],
      ["It admits the gaps.", "Where the films never give an answer, the page leaves a gap."],
    ],
    fine: ["Made by a fan.", "It is not connected to the people who own the films or the books."],
  },
  {
    name: "Spiral",
    theme: "spiral",
    laptop: true,
    icon: "planet",
    color: "#5b4bd0",
    url: "https://anm-nu.vercel.app/",
    link: "Start the trip",
    tools: ["Next.js", "TypeScript", "Three.js", "GSAP", "Tailwind CSS"],
    facts: [
      ["Sun", "is where you start"],
      ["Neptune", "is where you land"],
      ["3D", "all the way"],
    ],
    title: "Scroll through\nthe solar system.",
    intro: "A creative studio site where every section is a planet.",
    tour: {
      title: "Every section\nhas its own planet.",
      screens: [
        ["Sun", "spiral-1", "The first screen opens next to the Sun."],
        ["Earth", "spiral-2", "The studio\u2019s work floats close to home."],
        ["Jupiter", "spiral-3", "What the studio does, with Jupiter passing by."],
      ],
    },
    stories: [
      [
        "You scroll,\nthe camera flies.",
        "The planets are real 3D objects. As you read, the camera moves on to the next one.",
        "spiral-4",
      ],
    ],
    fine: ["You can stop and look.", "Click a planet to see it up close."],
  },
  {
    name: "Vizionize AI",
    tab: "Vizionize",
    theme: "viz",
    icon: "glasses",
    color: "#1b9c78",
    url: "https://shaggy-darlings-165755.framer.app/",
    link: "Visit the site",
    tools: ["Framer", "Stripe"],
    facts: [
      ["Framer", "from start to finish"],
      ["Stripe", "for payments"],
      ["100%", "responsive"],
    ],
    title: "A clearer look\nat smart glasses.",
    intro: "The landing page of a cleaner for smart glasses.",
    tour: {
      title: "One bottle,\none page.",
      screens: [
        ["Home", "viz-p1", "One drop on the lens says what the product does."],
        ["Features", "viz-p2", "Large pictures and very few words."],
        ["Up close", "viz-p3", "The bottle, the lenses and what it takes off them."],
      ],
    },
    stories: [
      [
        "Details in\nthe open.",
        "A table lists everything a buyer may ask about, from the formula to the size of the bottle.",
        "viz-p5",
      ],
    ],
    prints: {
      title: "Clean, like\nthe product.",
      text: "White space, glass and one mint green colour.",
      list: [
        ["viz-1", "The home page"],
        ["viz-2", "The features"],
      ],
    },
    fine: ["Questions, answered.", "An FAQ covers the common ones. Contact, terms and refunds have their own pages."],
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
