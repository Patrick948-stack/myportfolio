/**
 * Every word that lives in the code. fr.ts must have the same entries, or the
 * build fails. Text from the admin is translated beside its English instead.
 */
export const en = {
  site: {
    title: "Patrick Mulikuza — Mechanical & Software Engineering",
    description:
      "Mechanical engineering student at Lehigh University. Explore Patrick Mulikuza’s projects in robotics, mechanical design, instrumentation, and software.",
  },
  /** Written in the language it switches to. */
  switchLanguage: "Passer en français",
  /** Added after links to pages and files that are only in English. */
  inEnglish: "",
  /** Between a word and the detail after it, for screen readers. */
  labeled: (label: string, detail: string) => `${label}: ${detail}`,

  tracks: {
    mechanical: {
      title: "Mechanical Engineering & Physics",
      navLabel: "Mechanical & Physics",
      description: "Telescoping designs, autonomous drones, and lab work. From the initial engineering drawing to the simulation tests.",
      switchTo: "Switch to Mechanical & Physics",
      allProjects: "Mechanical & Physics projects",
    },
    software: {
      title: "Software Engineering",
      navLabel: "Software",
      description: "Web apps for students, tools for a physics lab, and simulators for robot teams.",
      switchTo: "Switch to Software",
      allProjects: "Software projects",
    },
  },

  menu: {
    main: "Main",
    label: "Menu",
    open: "Open menu",
    close: "Close menu",
    logo: "Patrick Mulikuza, home",
    sound: "Sound effects",
    home: "Home",
    start: "Start",
    about: "About",
    experience: "Experience",
    projects: "Projects",
    research: "Research",
    contact: "Contact",
    writing: "Writing",
  },

  hero: { choose: "Choose a side of my work" },
  trackHero: { resume: "View résumé", projects: "Explore my work" },
  about: { title: "About Me" },

  experience: {
    title: "Experience",
    work: "Work",
    education: "Education",
    skills: "Skills",
    visit: "Visit site",
    visitName: (name: string) => `Visit ${name}`,
  },

  orbit: { play: "Play the moving projects", pause: "Pause the moving projects" },

  work: {
    title: "My Work",
    /** As in "3 of 20". */
    of: "of",
    filter: "Filter projects",
    all: "All",
    none: "No projects in this section yet.",
    list: "Projects",
    previous: "Previous project",
    next: "Next project",
    pause: "Pause",
    play: "Play",
    seeDossier: "See dossier",
    openDemo: "Open demo",
    openDemoFor: (title: string) => `Open demo for ${title}`,
    viewProject: "View project",
  },

  dossier: {
    label: "Dossier",
    years: "Years",
    role: "Role",
    status: "Status",
    disciplines: "Disciplines",
    stack: "Stack",
    problem: "Problem",
    approach: "Approach",
    result: "Result",
    moreImages: "More images",
    fullSize: "(opens full size in a new tab)",
    moreProjects: "More projects",
    previous: "Previous",
    next: "Next",
    playClip: "Play clip",
    pauseClip: "Pause clip",
  },

  /** Filter tags. The admin keeps the English name, and this is what visitors read. */
  tags: {
    "Mechanical design": "Mechanical design",
    Physics: "Physics",
    Instrumentation: "Instrumentation",
    Simulation: "Simulation",
    Research: "Research",
    Electronics: "Electronics",
    "Web apps": "Web apps",
    AI: "AI",
    Data: "Data",
  },

  station: {
    title: "Fold it yourself",
    intro: "Turn the 3D model around, then fold it down. It’s a design study, so nothing has been built or load-tested.",
    open: "Open the 3D model",
    frame: "Interactive 3D model of the folding pull-up and dip station",
  },

  robots: {
    title: "Run a robot team",
    intro:
      "Robots that can’t talk end up mapping the same ground twice. Change how far they can communicate and watch the orange cells, which more than one robot had to discover. Press and hold on the map to call the team over.",
    map: (count: number) => `Map with ${count} robots exploring`,
    range: "Communication range",
    cells: (count: number) => `${count} cells`,
    count: "Robots",
    restart: "Start over",
    mapped: "Mapped",
    percent: (value: number) => `${value}%`,
    repeated: "Repeated discoveries",
    note: "A simplified illustration, not the research simulator.",
  },

  everest: {
    title: "Turn Everest around",
    intro: "A 3D elevation map I made at Whitman’s Immersive Stories Lab. Click or tap it, then drag to rotate and scroll or pinch to zoom.",
    loading: "Loading elevation data…",
    axis: "Elevation (m)",
  },

  services: { title: "What I Do" },

  research: {
    title: "Research & Writing",
    read: "Read Paper",
    papers: {
      "astro-agent": {
        tag: "ML / AI",
        description:
          "Proposes a multi-agent AI system to address the flood of new astronomy papers by extracting physical parameters from articles and cross-verifying them against official catalogs like SIMBAD and Gaia—flagging discrepancies and surfacing discoveries far faster than manual review.",
      },
      "cell-phone-radiation": {
        tag: "Physics",
        description:
          "Investigates whether radiation from phones and cell towers poses a cancer risk, concluding that non-ionizing signals lack the energy to cause cellular damage. Personal devices are a larger exposure source than distant towers, yet both remain well within legal safety limits.",
      },
      "crazy-bounces": {
        tag: "Physics",
        description:
          "Applies Newtonian mechanics to explain why a tennis ball rebounds nearly seven times its drop height when stacked on a basketball. Compares theoretical predictions against real-world experiments and accounts for energy loss and timing effects.",
      },
      "power-privilege": {
        tag: "Reflection",
        description:
          "Connects a talk on ethnic cleansing to systemic inequalities in physics, exploring the \"Matilda Effect\"—the historical erasure of women's scientific contributions—and arguing that even a field built on objective truth must actively dismantle ingrained social privilege.",
      },
      "relativistic-photography": {
        tag: "Physics / CS",
        description:
          "Uses Python simulations to visualize how a book would appear when moving at 95% the speed of light. Reveals that rather than simply looking compressed, the object appears twisted due to the Terrell-Penrose effect.",
      },
      "diffraction-metrology": {
        tag: "Physics",
        description:
          "Demonstrates how the wave nature of light can measure a human hair's diameter without contact. Using red and green lasers and Babinet's principle, both wavelengths produced consistent results, validating diffraction metrology as a reliable high-precision technique.",
      },
      "electric-fields": {
        tag: "Physics",
        description:
          "Models water molecules as electric dipoles to calculate the hidden forces that hold liquid water together and explain why ice, water, and steam behave so differently. Concludes that as charges balance out, their influence vanishes almost instantly beyond a material's surface.",
      },
    },
  },

  comingNext: {
    title: "Coming Next",
    intro: "Projects I’d like to build next. Pick one to see the plan.",
    list: "Planned projects",
    close: "Close",
    need: "Why",
    description: "The idea",
    stack: "Tools I plan to use",
    plan: "Plan",
    steps: (done: number, total: number) => (done ? `${done} of ${total} steps done` : `${total} steps`),
    done: "done",
  },

  contact: {
    title: "Contact Me",
    resume: "Download résumé",
    name: "Your Name",
    email: "Your Email",
    message: "Your Message",
    submit: "Submit",
    sent: "Sent",
    retry: "Retry",
    madeWith: "Made with",
    by: "by Patrick Mulikuza",
  },

  commands: {
    open: "Open command menu",
    search: "Search",
    title: "Command menu",
    placeholder: "Jump to a section or run a command…",
    none: (query: string) => `No commands match “${query}”`,
    shortcuts: "Keyboard Shortcuts",
    keys: {
      enter: "Enter",
      esc: "Esc",
      openMenu: "Open the command menu",
      move: "Move through results",
      run: "Run the highlighted command",
      closePanel: "Close any open panel",
      toggle: "Toggle this shortcuts panel",
    },
    list: {
      home: { label: "Go to Home", hint: "Start page" },
      mechanical: { label: "Go to Mechanical Engineering & Physics", hint: "Designs, robots, and lab work" },
      software: { label: "Go to Software Engineering", hint: "Web apps, tools, and simulators" },
      about: { label: "Go to About", hint: "Who I am" },
      experience: { label: "Go to Experience", hint: "Jobs, education, and skills" },
      portfolio: { label: "Go to Projects", hint: "Project work" },
      robots: { label: "Run a robot team", hint: "Interactive communication demo" },
      station: { label: "Fold the pull-up station", hint: "Interactive 3D model" },
      viz: { label: "Explore Mount Everest", hint: "Interactive 3D elevation map" },
      research: { label: "Go to Research & Writing", hint: "Papers and reflections" },
      blog: { label: "Go to Writing and Blog", hint: "Featured stories and posts" },
      contact: { label: "Go to Contact", hint: "Get in touch" },
      mute: { label: "Mute sound effects", hint: "Toggle UI sound design" },
      unmute: { label: "Enable sound effects", hint: "Toggle UI sound design" },
      resumeMechanical: { label: "Open mechanical résumé", hint: "PDF" },
      resumeSoftware: { label: "Open software résumé", hint: "PDF" },
      github: "Open GitHub",
      linkedin: "Open LinkedIn",
      email: "Email Patrick",
    },
  },

  blog: {
    metaTitle: "Writing — Patrick Mulikuza",
    metaDescription: "Stories Patrick Mulikuza wrote for Whitman College, and notes on physics, data, and software.",
    title: "Writing",
    featured: "Featured writing",
    featuredIntro: "Stories I wrote for Whitman College about its students, clubs, and classes, and a couple about me.",
    filter: "Filter stories",
    all: "All",
    minutes: (count: number) => `${count} min read`,
    readOnSite: "Read on site",
    viewAll: "View all posts",
    share: "Share",
    copyLink: "Copy link",
    shareOnX: "Share on X",
    shareOnLinkedIn: "Share on LinkedIn",
    topics: {
      "Personal stories": "Personal stories",
      "Campus life": "Campus life",
      "Careers & research": "Careers & research",
      "Creative work": "Creative work",
    },
    // The articles themselves, and so their titles, stay in English.
    stories: {
      "frisbee-fanatic": { summary: "I was an all-sports dropout. Then a very patient Frisbee team got hold of me.", date: "" },
      neuroscientist: {
        summary: "How Sofia Del Fiol went from a first chemistry class to presenting epilepsy research at a national conference.",
        date: "Spring 2026",
      },
      "roll-modelz": {
        summary: "Two recent grads made a documentary about a Walla Walla lowrider club and earned its trust by showing up.",
        date: "Winter 2026",
      },
      "ultimate-clubs": {
        summary: "Players on both Ultimate teams on competing hard, dancing at halftime, and welcoming beginners.",
        date: "April 2026",
      },
      "med-school": {
        summary: "What four years of getting ready for med school look like, through senior Marika Cartier’s story.",
        date: "March 2026",
      },
      "puzzle-room": {
        summary: "Behind the scenes as students turn a school building into a fairy-tale puzzle world for Halloween.",
        date: "December 2025",
      },
      seattle: {
        summary: "Cancer research, nonprofit work, and art collections, and what a summer in Seattle taught the interns.",
        date: "December 2025",
      },
      "career-advisor": {
        summary: "From sweating through my first mock interview to helping other students get ready for theirs.",
        date: "",
      },
      "study-abroad": {
        summary: "A dozen students on studying abroad, from the stress of packing to the sadness of leaving, mostly in their own words.",
        date: "2025",
      },
      "first-year-seminars": {
        summary: "Monsters, James Baldwin, and how your brain learns: a tour of the courses first-years can take.",
        date: "June 2025",
      },
      goldwater: {
        summary: "Two chemistry majors won a national research scholarship for their work on tiny crystals.",
        date: "May 2025",
      },
      "ultimate-nationals": {
        summary: "Both Ultimate teams swept their regional tournaments. Next stop: the national championships in Burlington, Washington.",
        date: "May 2025",
      },
      "mayo-clinic": {
        summary: "Two students head to Florida for ten weeks of research on brain disease and antibodies.",
        date: "April 2025",
      },
      "black-history-month": {
        summary: "History talks, poetry, art, and a hair care workshop: a month on campus and the groups behind it.",
        date: "February 2025",
      },
    },
  },

  notFound: {
    postTitle: "This post doesn’t exist",
    postText: "It may have been unpublished, renamed, or never existed. Head back to the writing index to find something else.",
    postLink: "Back to Writing",
    pageTitle: "This page doesn’t exist",
    pageText: "The address may have a typo, or the page may have moved.",
    pageLink: "Back to the start",
  },
};

export type Dictionary = typeof en;
