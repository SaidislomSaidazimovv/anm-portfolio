// One browser tab each. `theme` picks the look of the page.
export const projects = [
    {
      sample: true, // still the template author's project: replace it
      name: "Blink Booth",
      theme: "booth",
      icon: "camera",
      color: "#c8433a",
      url: "https://www.blinkbooth.online/",
      link: "Visit blinkbooth.online",
      tools: ["React", "Vite", "MediaPipe"],
      facts: [
        ["20,000", "users in one week"],
        ["Free", "and no account needed"],
        ["Private", "photos are never uploaded"],
      ],
      title: `A photo booth
in your browser.`,
      intro: "My photo booth got 20,000 users in one week. No app to install.",
      tour: {
        title: `Four poses,
one strip.`,
        screens: [
          ["Home", "blinkbooth-p1", "Step in from any phone. There is no app to install."],
          ["How it works", "blinkbooth-p5", "Five steps, from choosing a frame to saving the strip."],
          ["Frames", "blinkbooth-p7", "Look through the frames before you start."],
        ],
      },
      pick: {
        title: `Pick a frame.
Then pose.`,
        text: "The booth counts down and takes one to four photos.",
        tiles: [
          ["All packs", "blinkbooth-p2"],
          ["One pack", "blinkbooth-p6"],
          ["Live sky", "blinkbooth-p3"],
        ],
      },
      stories: [
        [
          `Pose in
the clouds.`,
          "Or in the middle of a fire. MediaPipe finds you in the camera picture, so the background can change while you pose.",
          "blinkbooth-p8",
        ],
        [
          `Your photos
stay yours.`,
          "Everything happens on your own device. The photos are never uploaded, and ads never load inside the booth.",
          "blinkbooth-p4",
        ],
      ],
      prints: {
        title: `It had to feel
like a real booth.`,
        text: "I wanted the page to open like a curtain. That\u2019s where the dark red and the cream paper come from.",
        list: [
          ["blinkbooth-1", "The home page"],
          ["blinkbooth-3", "Inside the booth"],
        ],
      },
      fine: [
        "Not happy with one?",
        "You can retake a photo, mirror it, turn it or change the order. Then you decorate the strip and save it.",
      ],
    },
    {
      sample: true, // still the template author's project: replace it
      name: "GlassDesk",
      theme: "glass",
      laptop: !0,
      icon: "window",
      color: "#6377f0",
      url: "",
      note: "Not public yet",
      tools: ["Rust", "Tauri", "React"],
      facts: [
        ["30", "widgets built in"],
        ["No code", "to make your own"],
        ["Windows 11", "still in testing"],
      ],
      title: `Widgets that live
behind your windows.`,
      intro: "30 see-through widgets for a Windows desktop.",
      tour: {
        title: `Your desktop,
but glass.`,
        screens: [
          ["Widgets", "glassdesk-1", "Nine of the widgets, showing sample data."],
          ["Gallery", "glassdesk-2", "Where you find and install more."],
          ["Studio", "glassdesk-3", "Start from a blank widget or a template."],
          ["Editor", "glassdesk-4", "Drag in text, shapes, charts or live data."],
        ],
      },
      says: [
        [
          "They stay out of the way.",
          "Clicks go through everywhere else. The widgets keep their place after a restart or a change of monitor.",
        ],
        ["They match your wallpaper.", "Each widget takes its colors from the picture behind it."],
      ],
      prints: {
        title: `Don\u2019t see it?
Make it.`,
        text: "Widget Studio lets you build a widget without writing code, and see it on glass as you work.",
        list: [
          ["glassdesk-3", "Widget Studio"],
          ["glassdesk-4", "Editing a clock"],
        ],
      },
      fine: [
        "Your searches stay on your PC.",
        "When you look up a city\u2019s weather, the search runs on your own computer. What\u2019s left is more testing on Windows and getting it ready to release.",
      ],
    },
    {
      sample: true, // still the template author's project: replace it
      name: "Applied Search Intelligence",
      theme: "search",
      tab: "Search Intelligence",
      icon: "search",
      color: "#22946f",
      url: "https://github.com/seavens3nt/flyrank-ml-internship",
      link: "See the code on GitHub",
      tools: ["Python", "DuckDB"],
      facts: [
        ["44 of 50", "picks were right"],
        ["3,477", "pages in the test"],
        ["8", "clients it had never seen"],
      ],
      title: `Spotting web pages
before they fade.`,
      intro: "My model picked 50 failing web pages and got 44 right.",
      tour: {
        title: `Fifty pages,
sorted.`,
        screens: [
          ["Results", "search-p1", "The model found more failing pages. The rule found bigger losses."],
          ["Study", "search-p2", "Editors only have time to check a few pages. This helps them choose."],
          ["Review desk", "search-p3", "A small tool that compares the two."],
        ],
      },
      stories: [
        [
          `Never seen
before.`,
          "My data covered 18,010 anonymized pages. I tested the model on eight clients it had never seen. A simple rule got 37 of 50 right.",
          { stat: ["44/50", "picks were right"], art: "picks" },
        ],
        [
          `More pages,
less lost.`,
          "The simple rule found fewer failing pages, but they had lost nearly four times as many views. Which is better depends on your goal.",
          { stat: ["4\xD7", "nearly, in views lost: the rule\u2019s picks against mine"], art: "lost" },
        ],
      ],
      says: [
        ["Both methods got the same clues.", "How often a page was shown, and how often people clicked it. Nothing that came later."],
        ["Next, I\u2019d try it with a real editor.", "And track both numbers before trusting either one."],
      ],
      fine: ["There is a catch.", "A page that slips from 110 views to 109 counts as a loss. So does one that loses 97,995."],
    },
    {
      sample: true, // still the template author's project: replace it
      name: "Featherweight",
      theme: "feather",
      icon: "feather",
      color: "#e06c97",
      url: "",
      note: "Not public yet",
      tools: ["Node.js", "Chrome"],
      facts: [
        ["1.1 to 15.7", "fps on a slow phone"],
        ["3.8 to 24.9", "fps on a slow laptop"],
        ["70 to 119", "fps on a gaming laptop"],
      ],
      title: `Find what\u2019s slowing
your website down.`,
      intro: "Then it fixes the lag and keeps the design.",
      tour: {
        title: `What lag
looks like.`,
        figure: "fall",
        screens: [
          ["Slow phone", { fps: [1.1, 15.7] }, "Each feather moves as often as my demo page did on a simulated slow phone."],
          ["Slow laptop", { fps: [3.8, 24.9] }, "The same page on a slow laptop."],
          ["Gaming laptop", { fps: [70, 119] }, "Here it was already smooth, so you may not see a difference."],
        ],
      },
      stories: [
        [
          `One suspect
at a time.`,
          "It opens the page in a real browser and switches things off one by one. If the page gets smoother, that\u2019s the culprit.",
          { figure: "suspects" },
        ],
        [
          `Same look,
less lag.`,
          "It keeps only the fixes that measurably help, then compares screenshots to check the page still looks the same.",
          { figure: "compare" },
        ],
      ],
      fine: [
        "What I don\u2019t know yet.",
        "Slow devices also get a lighter version of the page, which is part of the gain. Real sites aren\u2019t slow on purpose, so I expect smaller gains there.",
      ],
    },
    {
      sample: true, // still the template author's project: replace it
      name: "Stash",
      theme: "stash",
      laptop: !0,
      icon: "bag",
      color: "#3f78d8",
      url: "https://github.com/AshenDary/Web-Application-Development",
      link: "See the code on GitHub",
      tools: ["React", "Tailwind CSS", "Express", "MongoDB"],
      facts: [
        ["Three", "kinds of account"],
        ["Two", "people made it"],
        ["Demo", "no real payments"],
      ],
      title: `A shop that looks like
an old computer.`,
      intro: "A school project where every page opens like a window.",
      tour: {
        title: `Every page
is a window.`,
        screens: [
          ["Shop", "stash-1", "The marketplace, with sample products."],
          ["Hot drops", "stash-2", "Items that are only on sale for a while."],
          ["Log in", "stash-3", "For buyers and sellers, above a small pixel city."],
        ],
      },
      pick: {
        title: `Fill a cart.
Follow it.`,
        text: "Every order earns points. The checkout is a demo, so no payment is ever collected.",
        tiles: [
          ["Product", "stash-5"],
          ["Cart", "stash-4"],
          ["Receipt", "stash-6"],
        ],
      },
      stories: [
        [
          `Sellers get
their own side.`,
          "They list their items, send out what they sell, and add a tracking number for the buyer to follow.",
          "stash-7",
        ],
      ],
      prints: {
        title: `I designed it.
Then I built it.`,
        text: "My part was all of the UI and UX, the accounts and sign-in, and the shop functions, such as checkout and the seller\u2019s orders.",
        list: [
          ["stash-8", "Making an account"],
          ["stash-9", "Adding something to sell"],
        ],
      },
      fine: [
        "Nothing sells twice.",
        "The server checks the stock again as each order goes in, so two people can\u2019t buy the same last item. Passwords are stored hashed, never as plain text.",
      ],
    },
    {
      sample: true, // still the template author's project: replace it
      name: "PolyMerge",
      theme: "graph",
      icon: "pill",
      color: "#25909c",
      url: "https://github.com/AshenDary/PolyMerge",
      link: "See the code on GitHub",
      tools: ["Python", "FastAPI", "Fastify", "Neo4j", "scikit-learn"],
      facts: [
        ["299", "drugs"],
        ["25", "diseases"],
        ["130,422", "drug pairs with a known risk level"],
      ],
      title: `Fewer drugs,
more diseases covered.`,
      intro: "A research project with two teammates.",
      tour: {
        title: `Find the drugs
that overlap.`,
        figure: "cover",
        note: "An example to show the idea, not a finding.",
        screens: [
          ["One each", {}, "Some people take a drug for each of their illnesses."],
          ["Fewer drugs", {}, "A graph looks for small sets that cover several at once."],
          ["The risk", {}, "Then a model rates how strongly the drugs in a set interact."],
        ],
      },
      stories: [
        [
          `It shows
its work.`,
          "Every result comes with the evidence behind it. When something is missing from the data, PolyMerge says so instead of filling the gap.",
          { figure: "dots" },
        ],
      ],
      scores: {
        title: `Better than guessing.
Not perfect.`,
        text: "We compared three models and the random forest did best. It still misses many serious interactions.",
        list: [
          [0.8, "AUROC", "Telling the levels apart"],
          [0.52, "Macro F1", "Minor, moderate and major, averaged"],
          [0.48, "Balanced accuracy", "Share of each level it found"],
        ],
        note: "Scores are out of 1, measured once on drug pairs kept out of training. Guessing would get about 0.5 on the first and 0.33 on the last.",
      },
      says: [
        ["I connected the pieces.", "The APIs between the website, the graph and the model, and the service that runs the trained model."],
        ["You choose the diseases.", "PolyMerge ranks the sets that cover the most with the fewest drugs."],
      ],
      fine: [
        "Not medical advice.",
        "It\u2019s a research prototype. It can\u2019t say whether a set of drugs would work or be safe for anyone.",
      ],
    },
    {
      sample: true, // still the template author's project: replace it
      name: "Radiation Profiling",
      theme: "warning",
      tab: "Radiation",
      icon: "radiation",
      color: "#9271dc",
      url: "",
      note: "The code is private for now",
      tools: ["Python", "scikit-learn", "Streamlit"],
      facts: [
        ["21", "stations across the U.S."],
        ["Up to 17", "features per reading"],
        ["5", "people on the team"],
      ],
      title: `Teaching a computer
what normal looks like.`,
      intro: "A study with four teammates.",
      tour: {
        title: `The study,
in short.`,
        figure: "normal",
        note: "A simulated example to show the idea, not real readings.",
        screens: [
          ["One station", {}, "There is always a little radiation around us. Which of these readings are strange?"],
          ["Its normal", {}, "Each hour is compared with the station\u2019s own past, its neighbors and its place."],
          ["The odd ones", {}, "The most unusual 1% go on a list for a person to check."],
        ],
      },
      stories: [
        [
          `Rain can
raise it, too.`,
          "A reading can go up for a few hours when it rains, and stations high in the mountains usually read higher. So one fixed alarm level doesn\u2019t work well.",
          { figure: "rain" },
        ],
        [
          `Similar hours
form groups.`,
          "Three methods score how unusual each hour is: Isolation Forest, Local Outlier Factor and the distance to the nearest group.",
          { figure: "groups" },
        ],
      ],
      says: [["Final results aren\u2019t out yet.", "The pipeline and the dashboard are built, so there are no results here for now."]],
      fine: [
        "Unusual, not dangerous.",
        "A flagged reading is a reason to look closer. It doesn\u2019t mean that anything is wrong. The study is designed for readings from RadNet, the public monitoring network of the U.S. EPA.",
      ],
    },
  ];
