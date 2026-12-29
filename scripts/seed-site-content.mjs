import { fileURLToPath } from "url";
import path from "path";
import { Client } from "pg";
import nextEnv from "@next/env";
import { dossiers } from "./project-dossiers.mjs";

const { loadEnvConfig } = nextEnv;
const projectDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
loadEnvConfig(projectDir);

// Stable per-project todo ids (t1, t2, ...) are fine here since this seed
// only ever runs once per key (ON CONFLICT DO NOTHING) — no need for real UUIDs.
function todos(items) {
  return items.map((text, i) => ({ id: `t${i + 1}`, text, done: false }));
}

// Initial content for new installs. Existing CMS rows are kept when seeding.
export const seed = {
  hero: {
    titles: [
      "Mechanical design",
      "Robotics",
      "Physics",
      "Software"
    ],
    headline: "Patrick Mulikuza",
    subtitle: "I am a mechanical engineering student with a background in physics and computer science. I like designing new devices and software that solve day-to-day problems. Which side would you like to explore?"
  },

  about: {
    photo: "/images/user.png",
    bio: [
      "I’m pursuing a B.S. in Mechanical Engineering with a minor in Computer Science at Lehigh University after two years of computer science, physics, and mathematics at Whitman College.",
      "At Lehigh, I work with Prof. Hsuan-Wei Lee on how communication limits affect teams of robots exploring unknown terrain. I’m also a Design Labs Tech Fellow at Wilbur Powerhouse, where I support electronics, robotics, and fabrication spaces.",
      "I like projects where I can connect a physical design to the software that makes it work. That’s taken me from lab instrumentation for measuring violin-plate vibrations to a simulated self-balancing tablet stand and a camera-guided blimp redesign."
    ],
    bioMechanical: [
      "I’m pursuing a B.S. in Mechanical Engineering at Lehigh University. Before that, I spent two years studying physics, computer science, and mathematics at Whitman College.",
      "I work with Prof. Hsuan-Wei Lee on how communication limits affect teams of robots exploring unknown terrain. I’m also a Design Labs Tech Fellow at Wilbur Powerhouse, where I support the electronics, robotics, and fabrication spaces.",
      "I learn by designing devices that solve problems I encounter in my day-to-day life: a portable pull-up and dip station that folds using a telescoping design, a self-balancing tablet stand that I’ve tested in simulation and plan to train with reinforcement learning, and a new drone frame for a balloon-chasing blimp. I’m looking for Summer 2027 internships in robotics, mechatronics, and product design, and I’m considering a master’s or PhD in robotics and automation.",
    ],
    bioSoftware: [
      "I’m minoring in Computer Science at Lehigh University alongside my Mechanical Engineering degree, after two years of computer science, physics, and mathematics at Whitman College.",
      "At Whitman, I built a desktop app to replace a physics lab’s LabVIEW setup. It controls the camera and signal generator and shows plate vibrations live. At Lehigh, I’m building the simulator and dashboard for research on robot teams with limited communication.",
      "I also build web apps for students, including Quill for keeping track of applications and Prereq for finding out which skills internships ask for. I’m looking for Summer 2027 engineering internships.",
    ],
    skills: [
      {
        category: "Mechanical Design & Fabrication",
        track: "mechanical",
        iconKey: "tools",
        items: [
          "3D CAD",
          "Engineering drawings",
          "Design for additive manufacturing",
          "Prototyping"
        ]
      },
      {
        category: "Robotics & Embedded Systems",
        iconKey: "concepts",
        items: [
          "Multi-robot simulation",
          "ESP32",
          "C/C++",
          "Arduino",
          "Bluetooth Low Energy"
        ]
      },
      {
        category: "Instrumentation & Analysis",
        iconKey: "concepts",
        items: [
          "Python",
          "OpenCV",
          "PyVISA / SCPI",
          "PyQt5",
          "NumPy",
          "Matplotlib"
        ]
      },
      {
        category: "Web Development",
        track: "software",
        iconKey: "code",
        items: [
          "TypeScript",
          "JavaScript",
          "React",
          "Next.js",
          "PostgreSQL"
        ]
      },
      {
        category: "Spoken Languages",
        iconKey: "language",
        items: [
          "English",
          "French",
          "Swahili"
        ]
      }
    ],
    experiences: [
      {
        track: "mechanical",
        period: "Oct 2026 – Present",
        role: "Mechanical Engineering Research Intern",
        org: "Lehigh University",
        category: "Robotics",
        description: "Studying how communication range affects a team of robots exploring unknown terrain. I built the grid simulation that measures coverage, duplicated effort, and network connectivity.",
      },
      {
        track: "software",
        period: "Oct 2026 – Present",
        role: "Mechanical Engineering Research Intern",
        org: "Lehigh University",
        category: "Robotics",
        description: "Built a Python simulator, an experiment runner, and a local dashboard for replaying trials and inspecting robot paths, map coverage, and metrics.",
      },
      {
        track: "mechanical",
        period: "Sep 2026 – Present",
        role: "Design Labs Tech Fellow",
        org: "Wilbur Powerhouse, Lehigh University",
        category: "Makerspace",
        description: "Support the electronics and robotics studios, makerspace, and additive manufacturing lab, as well as the Integrated Product Development Zone and Materials Store.",
      },
      {
        track: "mechanical",
        period: "Started May 2026",
        role: "Highberg Physics Research Assistant",
        org: "Hoffman Physics Research Lab, Whitman College",
        category: "Physics",
        description: "Worked on laser speckle interferometry for violin and viola plates. I connected the camera and signal generator so the lab can sweep through frequencies and watch the vibration patterns live.",
      },
      {
        track: "software",
        period: "Started May 2026",
        role: "Highberg Physics Research Assistant",
        org: "Hoffman Physics Research Lab, Whitman College",
        category: "Physics",
        description: "Built a cross-platform Python app to replace a LabVIEW workflow. It handles camera capture, signal-generator control, frequency sweeps, live vibration images, and intensity plots.",
      },
      {
        track: "software",
        period: "Nov – Dec 2025",
        role: "Student Data Visualizer",
        org: "Whitman College Immersive Stories Lab",
        category: "Data visualization",
        description: "Turned climate and elevation datasets into interactive Plotly visualizations. The lab selected the climate visualizations for future use in its immersive display.",
      },
      {
        track: "software",
        period: "Started Sep 2025",
        role: "ACM Board Member",
        org: "Whitman College",
        category: "Leadership",
        description: "Helped design the Whitman Innovation Lab and led workshops on GitHub and portfolio development.",
      },
    ],
    educations: [
      {
        year: "Expected Dec 2028",
        institution: "Lehigh University",
        location: "Bethlehem, PA",
        degree: "B.S. in Mechanical Engineering, Minor in Computer Science"
      },
      {
        year: "Aug 2024 – May 2026",
        institution: "Whitman College",
        location: "Walla Walla, WA",
        degree: "Coursework in computer science, physics, and mathematics"
      },
      {
        year: "May 2024",
        institution: "United World College (UWC) East Africa",
        location: "Arusha, Tanzania",
        degree: "IB Diploma"
      }
    ]
  },

  services: {
    items: [
      {
        iconKey: "flask",
        title: "Robotics Research",
        track: "both",
        description: "I use reproducible simulations to study how robots share information and coordinate when their communication range is limited.",
        stack: [
          "Python",
          "Simulation",
          "Experimental design"
        ],
        ctaLabel: "Explore the research",
        ctaHref: "https://github.com/Patrick948-stack/multi-robot-exploration"
      },
      {
        iconKey: "microchip",
        title: "Mechanical Design & Mechatronics",
        track: "mechanical",
        description: "I work through the design, sensing, and control of physical systems, from a folding mechanism to a redesigned blimp gondola.",
        stack: [
          "CAD",
          "Additive manufacturing",
          "ESP32",
          "C/C++"
        ],
        ctaLabel: "See the projects",
        ctaHref: "#portfolio"
      },
      {
        iconKey: "code",
        title: "Software & Instrumentation",
        track: "software",
        description: "I build tools that support real workflows, including software for lab measurements and a planner for students managing applications.",
        stack: [
          "Python",
          "PyQt5",
          "PyVISA",
          "React",
          "TypeScript"
        ],
        ctaLabel: "Try Quill",
        ctaHref: "https://quill-applications.vercel.app/"
      }
    ]
  },

  portfolio: {
    items: [
      {
        id: "telescoping-pull-up-station",
        tags: ["Mechanical design"],
        track: "mechanical",
        title: "Folding Pull-Up & Dip Station",
        description: "A freestanding station with telescoping legs that folds down for storage. I took it through four design versions, with a 3D model, 13 drawing sheets, and preliminary load calculations. It’s a design study and hasn’t been built.",
        href: "https://github.com/Patrick948-stack/telescoping-design-pull-up-bar--dips",
        image: "/images/projects/pullup.webp",
        demoHref: "https://patrick948-stack.github.io/telescoping-design-pull-up-bar--dips/",
      },
      {
        id: "uni-app-tracker",
        tags: ["Web apps"],
        title: "Quill — Application Planner",
        description: "Open-source planner for college, transfer, and graduate applications. Brings deadlines, recommendations, essays, and decisions into one workspace with optional cross-device sync.",
        href: "https://github.com/Patrick948-stack/Uni-App-Tracker",
        image: "/images/projects/quill.webp",
        demoHref: "https://quill-applications.vercel.app/",
      },
      {
        id: "duckpath",
        tags: ["Web apps"],
        title: "Prereq",
        description: "See which skills real internship postings ask for, in the employers’ own words, with free ways to learn them. It grew out of DuckPath, a Streamlit app I built with a teammate.",
        href: "#",
        image: "/images/projects/prereq.webp",
        demoHref: "https://prereq-sigma.vercel.app/",
      },
      {
        id: "espi-vibration",
        tags: ["Physics", "Instrumentation"],
        track: "both",
        title: "ESPI Plate Vibration Analysis",
        description: "A Python desktop app I built for a Whitman physics lab to replace its LabVIEW setup for studying violin and viola plates. It controls the camera and signal generator, runs frequency sweeps, and shows vibration images live.",
        href: "https://github.com/Patrick948-stack/espi-plate-vibration",
        image: "/images/work-espi-vibration.png",
      },
      {
        id: "multi-robot-exploration",
        tags: ["Simulation", "Research"],
        track: "both",
        title: "Multi-Robot Exploration",
        description: "Ongoing Lehigh research with Prof. Hsuan-Wei Lee. I built a grid simulator and dashboard to study how communication range affects a robot team’s coverage, duplicated work, and connectivity.",
        href: "https://github.com/Patrick948-stack/multi-robot-exploration",
        image: "/images/projects/multi-robot.webp",
      },
      {
        id: "smart-ipad-stand",
        tags: ["Mechanical design", "Simulation"],
        track: "both",
        title: "Self-Balancing iPad Stand",
        description: "A motorized stand designed to weigh a phone or tablet, find its balance point, and move three joints to keep it steady. I tested the control program in a physics simulation. It hasn’t been built yet.",
        href: "https://github.com/Patrick948-stack/smart-iPad-stand-design",
        image: "/images/projects/ipad.webp",
      },
      {
        id: "esp-fly-blimp",
        tags: ["Mechanical design", "Simulation"],
        track: "both",
        title: "ESP-FLY Blimp Redesign",
        description: "A personal project building on Lehigh Swarm Robotics Club’s camera-guided blimp. I redesigned the gondola and changed how the blimp approaches a balloon. Both are tested in simulation only, not printed or flown.",
        href: "https://github.com/Patrick948-stack/Blimp-Club-Project",
        image: "/images/projects/blimp.webp",
      },
      {
        id: "live-captions",
        tags: ["Web apps", "AI"],
        title: "Live Captions",
        description: "A web app that listens through your microphone and captions what it hears, made for following movies. It runs Whisper in the browser and falls back to the built-in speech recognition where Whisper can’t run.",
        href: "https://github.com/Patrick948-stack/live-captions",
        demoHref: "https://patrick948-stack.github.io/live-captions/",
      },
      {
        id: "door-sensor",
        tags: ["Electronics"],
        track: "both",
        title: "CS Commons Door Sensor",
        description: "A working ESP32-S3 prototype, built with two teammates, that detects people in a doorway with an ultrasonic sensor and plays a welcome message. I added the Bluetooth phone alerts and wrote the documentation.",
        href: "https://github.com/Patrick948-stack/cs-commons-door-sensor",
        image: "/images/projects/door-sensor.webp",
      },
      {
        id: "skyler-effect",
        tags: ["Web apps"],
        title: "The Skyler Effect",
        description: "An interactive site about why audiences judge female anti-heroes more harshly than male ones. Visitors take a short test that runs entirely in the browser, then explore the research behind it. Made for a writing class at Lehigh.",
        href: "#",
        image: "/images/projects/skyler-effect.webp",
      },
      {
        id: "whitman-ai",
        tags: ["AI", "Web apps"],
        title: "Whitman AI",
        description: "A campus chatbot from Whitman’s 2025 hackathon, where our team took 2nd place. I built the front end with HTML, CSS, and JavaScript and organized the campus information the chatbot used.",
        href: "#",
      },
      {
        id: "so-what-are-we",
        tags: ["Web apps"],
        title: "So… What Are We?",
        description: "A quiz for college couples deciding whether to make it official. Each person answers privately, and the shared results unlock only when both have finished. Built with Next.js, TypeScript, and Supabase.",
        href: "https://github.com/Patrick948-stack/so-what-are-we",
        image: "/images/projects/so-what-are-we.webp",
      },
      {
        id: "whitmhack-site",
        tags: ["Web apps"],
        title: "WhitmHack 2026 — Hackathon Website",
        description: "I built the first version of the site for Whitman College’s student hackathon with React, Vite, and Framer Motion. Classmates in ACM Whitman have since redesigned and maintained it.",
        href: "https://github.com/ACMWhitman/whitmhack-site",
        image: "/images/projects/whitmhack.webp",
        demoHref: "https://whitmhack-site.vercel.app/",
      },
      {
        id: "tutor-match",
        tags: ["Web apps"],
        title: "Tutor Match — Whitman College",
        description: "A front-end prototype for matching Whitman students with tutors by workload, availability, and GPA. Includes student, tutor, and admin views, with data stored in the browser.",
        href: "https://github.com/Patrick948-stack/tutor-match",
        image: "/images/work-tutor-match.png",
      },
      {
        id: "smart-switch-actuator",
        tags: ["Electronics", "Simulation"],
        track: "both",
        title: "Smart Switch Actuator",
        description: "A concept for flipping an existing light switch with two small servos, without touching the wiring. The control logic works in a Wokwi simulation. The bracket, phone control, and hardware are still to come.",
        href: "https://github.com/Patrick948-stack/Smart-Switch-Actuator",
        image: "/images/projects/smart-switch.webp",
        demoHref: "https://wokwi.com/projects/480059801333264385",
      },
      {
        id: "mount-everest",
        tags: ["Data"],
        title: "3D Elevation Plot of Mount Everest",
        description: "An interactive 3D map of Mount Everest, made from CSV elevation data with JavaScript and Plotly.js.",
        href: "https://github.com/Patrick948-stack/3D-Elevation-Plot-Mount-Everest",
        image: "/images/work-2.png",
      },
      {
        id: "compass",
        tags: ["AI"],
        title: "Compass — Your University in Slack",
        description: "An in-progress Slack agent to help students find campus support. The public repository has the design so far, including the architecture, scope, assistant prompt, and sample campus data.",
        href: "https://github.com/Patrick948-stack/compass-slack-agent",
        image: "/images/work-compass-slack.png",
      },
      {
        id: "racial-bias-research",
        tags: ["AI", "Research"],
        title: "Racial Bias in Image Captioning Models",
        description: "An independent study with Prof. Pitigala at Whitman College. I reviewed research on bias in image captioning models and helped design a study to test for it.",
        href: "#",
        image: "/images/work-3.png",
      },
      {
        id: "gpa-visualizer",
        tags: ["Data"],
        title: "GPA Visualizer & Certificate Generator",
        description: "A Python program that charts how each course contributes to a student’s semester GPA with Matplotlib, then draws a GPA certificate with Turtle graphics.",
        href: "https://github.com/Patrick948-stack/GPA-Visualizer-Certificate-Generator-Python-",
        image: "/images/work-1.png",
      },
      {
        id: "adrian-portfolio",
        tags: ["Web apps"],
        title: "Adrian Ackerman — Portfolio",
        description: "A portfolio website for Adrian Ackerman, who works in video production, photography, and content strategy. I built it from a tutorial base and added an original animated experience section.",
        href: "https://patrick948-stack.github.io/adrian-portfolio/",
        image: "/images/work-adrian-portfolio.png",
      },
      {
        id: "rose-portfolio",
        tags: ["Web apps"],
        title: "Rosemary Mbao — Personal Portfolio",
        description: "A portfolio site for Rosemary Mbao, a student journalist and broadcast reporter at Northwestern University. It was my first React project.",
        href: "https://github.com/Patrick948-stack/rose-portfolio",
        image: "/images/work-rose-portfolio.png",
      },
    ],
  },

  comingNext: {
    items: [
      {
        id: "intellectual-deep-dive-platform",
        name: "Intellectual Deep-Dive Platform",
        needBehind:
          "I want a place to show how my thinking on a topic evolves across books, papers, podcasts, and articles — not just track ratings like Goodreads or Letterboxd do.",
        description:
          "I'm building a social app where the core unit is a themed \"collection\" (deep dive) holding items (books/papers/podcasts/articles), each with my own timestamped notes, plus a follow-based social feed.",
        techStack: ["Next.js", "React", "Supabase (auth, Postgres, storage)", "Tailwind CSS"],
        todos: todos([
          "I finalize the DB schema (collections, items, notes tables + relations)",
          "I set up my Supabase project + auth",
          "I scaffold the Next.js app + Tailwind config",
          "I build collection CRUD (create/edit/delete, public/private toggle)",
          "I build item CRUD within a collection (type, status, metadata)",
          "I build notes CRUD per item",
          "I build the follow system",
          "I build the social feed",
          "I build the user profile page",
          "I add cover image upload for collections",
          "I do a UI/UX polish pass",
          "I deploy the MVP",
          "I get 5–10 test users and collect feedback",
          "I iterate on the core loop before adding AI features",
        ]),
      },
      {
        id: "ai-reading-companion",
        name: "AI Reading Companion (book reader app)",
        needBehind:
          "I want an AI-powered EPUB/PDF reader that can answer questions, summarize, and track characters — without spoiling plot points I haven't reached yet.",
        description:
          "I'm building a reader app with spoiler-safe AI Q&A (scoped to my reading progress), chapter summaries, a progressive character dashboard, and a built-in dictionary/vocab + quote saving system.",
        techStack: ["Lovable", "Supabase + pgvector", "EPUB/PDF parsing pipeline"],
        todos: todos([
          "I finalize my full Lovable build prompt",
          "I build the EPUB parser",
          "I build the PDF parser",
          "I set up the Supabase schema",
          "I implement reading progress tracking",
          "I build the library/bookshelf view",
          "I build reader display settings",
          "I set up the pgvector embeddings pipeline per chapter",
          "I implement the spoiler-safe retrieval filter",
          "I build the AI Q&A feature",
          "I build the chapter summary generator",
          "I build progressive character extraction + dashboard",
          "I build vocabulary saving + definitions",
          "I build quote/phrase saving",
          "I add vocab export to CSV/Anki",
          "I QA the spoiler-safety logic",
          "I launch the MVP with a few test books",
        ]),
      },
      {
        id: "internship-alert-capture-app",
        name: "Internship Alert Capture App",
        needBehind:
          "I keep seeing internship opportunities in short-form social videos and forgetting about them — I want an Osta-style import pipeline for internships.",
        description:
          "I'm building an app that ingests a shared social post/video, transcribes it, extracts structured internship details, and sets reminders.",
        techStack: ["Expo/React Native", "yt-dlp", "faster-whisper", "LLM API", "Supabase"],
        todos: todos([
          "I define the data schema for opportunities",
          "I set up my Supabase project",
          "I scaffold the Expo/React Native shell",
          "I build the share-sheet intake",
          "I implement the yt-dlp scraping service",
          "I integrate faster-whisper transcription",
          "I build the LLM extraction prompt",
          "I wire the extraction pipeline end-to-end",
          "I build the saved-opportunities list UI",
          "I implement deadline reminder notifications",
          "I add manual edit/correction for extracted fields",
          "I test the pipeline against real posts for accuracy",
          "I polish and ship the MVP to my own phone",
        ]),
      },
      {
        id: "career-prep-roadmap-app",
        name: "Career Prep Roadmap App",
        needBehind:
          "I want a tool that shows exactly what skills recruiters look for in a target role and points to free ways to build them, instead of vague advice.",
        description:
          "I'm building an app where a user types a target role and gets real job-posting-derived skills, curated free resources, project ideas, alternate proof-of-work paths, matched job simulations, and interview prep.",
        techStack: ["Streamlit", "Python", "job-posting API/search", "LLM API", "curated Python dictionaries"],
        todos: todos([
          "I define the full roadmap phases",
          "I build the base `LEARNING_RESOURCES` dictionary structure",
          "I build the job-posting fetch/search integration",
          "I build the skill-extraction LLM call",
          "I build the resource-matching logic",
          "I build the \"not yet curated\" fallback message",
          "I build the AI project-idea generator",
          "I build the static practice-resources dictionary",
          "I wire the job-simulation matching",
          "I build the networking/outreach guidance layer",
          "I build the Streamlit UI",
          "I set up the GitHub repo + branch protection",
          "I split remaining tasks with my collaborator",
          "I run an internal test with 2–3 sample roles",
          "I polish the UI and ship for the hackathon/demo",
        ]),
      },
      {
        id: "cs-learning-resources-agent",
        name: "CS Learning Resources Agent",
        needBehind:
          "Beginners don't know which specific, free, high-quality resource to use for a given skill — I want to solve that with a curated backend.",
        description:
          "I'm building the engine behind the career prep app: a deeply enriched dictionary of learning resources per skill, plus role-based job/interview simulation matching.",
        techStack: ["Python", "collaborative Git workflow"],
        todos: todos([
          "I build the initial flat `LEARNING_RESOURCES` dictionary",
          "I restructure it into the nested format",
          "I enrich all skill entries with the full field set",
          "I expand the `_ALIASES` dictionary",
          "I write the `JOB_SIMULATIONS` and `INTERVIEW_SIMULATORS` dictionaries",
          "I implement the `_match_role()` helper",
          "I implement `get_simulations()`",
          "I fix the `_ROLE_KEYWORDS` false-positive risk",
          "I add the remaining roles (data/analytics, consulting/corporate)",
          "I verify all simulation/interview links are live",
          "I write unit tests for the matching logic",
          "I integrate the module into the main Streamlit app",
          "I run a full end-to-end test across all skill/role combos",
        ]),
      },
      {
        id: "astro-agent",
        name: "Astro-Agent",
        needBehind:
          "I want to bridge unstructured astronomy literature and structured celestial catalogs as part of my independent-study-style research with Sita, under my supervisor.",
        description:
          "I'm building a multi-agent framework that extracts celestial objects and physical parameters from astrophysics papers, then verifies claims against SIMBAD, Gaia, and NED.",
        techStack: [
          "AstroBERT/NER models",
          "LLMs",
          "LangGraph",
          "Astroquery API",
          "Label Studio",
          "Gradio/Hugging Face Spaces",
        ],
        todos: todos([
          "I write the project abstract and scope",
          "I build the full learning roadmap",
          "I learn neural network/BERT foundations",
          "I learn NER and token classification concepts",
          "I set up Label Studio and annotate initial training data",
          "I fine-tune AstroBERT on the annotated data",
          "I build the Astroquery integration (SIMBAD, Gaia, NED)",
          "I implement the sigma statistical test and Astropy units",
          "I design the 4-agent LangGraph pipeline",
          "I integrate the Anthropic API with hallucination-prevention prompting",
          "I build per-agent unit tests",
          "I test on a sample batch of real papers",
          "I refine the conflict-flagging logic",
          "I deploy a demo via Gradio on Hugging Face Spaces",
          "I write up results for my supervisor",
        ]),
      },
      {
        id: "karibu-ai-study-abroad-advisor",
        name: "Karibu — AI Study Abroad Advisor",
        needBehind:
          "Students in developing nations, starting with Francophone Africa, have academic ambition but no institutional counseling to navigate international admissions and scholarships — I want to build something reliable and real.",
        description:
          "I'm building a free, multilingual AI agent that turns \"I want to study X abroad\" into a reliable, saveable roadmap: schools, funding, deadlines, and a to-do list.",
        techStack: [
          "Next.js + TypeScript",
          "FastAPI",
          "Anthropic API",
          "Postgres",
          "Supabase + pgvector",
          "Render/Fly.io",
        ],
        todos: todos([
          "I write the full product spec",
          "I resolve engineering gaps (privacy, cost controls, PDF gen, eval harness)",
          "I design the 4-agent architecture (Intake → Planner → Verifier → Writer + Librarian)",
          "I write the full tech-by-tech learning roadmap",
          "I learn Next.js/TypeScript",
          "I learn FastAPI",
          "I learn the Anthropic API and forced tool use",
          "I set up Postgres + Supabase with RLS",
          "I set up pgvector for source retrieval",
          "I build the Librarian offline job",
          "I build the Intake agent",
          "I build the Planner agent",
          "I build the Verifier agent",
          "I build the Writer agent",
          "I implement the anonymous ID persistence model",
          "I build PDF export of the roadmap",
          "I build the pre-launch eval harness",
          "I deploy the MVP",
          "I test with a real Francophone African student",
          "I launch v1 publicly",
        ]),
      },
      {
        id: "book-companion",
        name: "Book Companion",
        needBehind:
          "I read a lot, and I always wish the book could talk back. Half the time I'm looking up a word, trying to remember who a character is, or wanting a quick recap of what happened three chapters ago instead of flipping back.",
        description:
          "A web app for reading books — epubs and PDFs — with an AI built in that can answer questions about what you're reading, give you chapter summaries, and keep a live characters dashboard so you never lose track of who's who. It also has a built-in dictionary: highlight a word or phrase you want to learn or remember, save it, and build your own vocabulary list as you read.",
        techStack: [
          "React + Vite",
          "Tailwind",
          "epub.js / pdf.js for rendering",
          "Claude API for Q&A and summarization",
          "Postgres for user libraries and saved words",
        ],
        todos: todos([
          "Epub/PDF renderer and reading UI",
          "AI chat panel scoped to book content",
          "Chapter summary generation",
          "Live character dashboard",
          "Built-in dictionary + save-word flow",
          "Vocabulary list view with review mode",
        ]),
      },
      {
        id: "ai-course-platform",
        name: "AI Course Platform",
        needBehind:
          "Online courses are usually one-directional — video, quiz, move on. I want something that actually teaches back, like a real tutor sitting across from you.",
        description:
          "An online course platform with an AI built in that grades your work, gives feedback, and explains content in a video-call conversational format — like actually talking to a tutor instead of reading a wall of text.",
        techStack: [
          "React + Vite",
          "Tailwind",
          "Claude API for grading/feedback",
          "real-time voice/video pipeline (WebRTC + TTS/STT)",
          "Postgres for course + progress data",
        ],
        todos: todos([
          "Course/lesson structure and content upload",
          "AI grading pipeline",
          "Feedback generation",
          "Conversational video-call explain mode",
          "Student progress tracking",
        ]),
      },
      {
        id: "movie-translator",
        name: "Movie Translator",
        needBehind:
          "So much good film and TV never reaches people because of the language barrier, and subtitles only get you so far.",
        description:
          "A tool that produces dubbed versions of movies and shows — translating and voicing content so it's watchable in another language, not just readable.",
        techStack: [
          "Python pipeline (speech-to-text, translation via LLM, voice cloning/TTS)",
          "FFmpeg for audio/video sync",
          "React front end for upload and playback",
        ],
        todos: todos([
          "Speech-to-text extraction from source video",
          "Translation pipeline",
          "Voice synthesis / dubbing",
          "Audio-video re-sync",
          "Upload + playback interface",
        ]),
      },
      {
        id: "inbox-reader",
        name: "Inbox Reader",
        needBehind:
          "I don't want another preferences menu with a hundred checkboxes. I want an assistant that learns how I actually treat my inbox and adjusts.",
        description:
          "A browser extension with an AI model that reads your emails and summarizes them for you. It learns which emails to ignore based on your own pattern of reading and ignoring — or you can just tell it. No old-fashioned preferences page with pre-built options; you decide what the options are, by talking to it.",
        techStack: [
          "Chrome extension (Manifest V3)",
          "Gmail API",
          "Claude API for summarization + preference inference",
          "local storage for learned patterns",
        ],
        todos: todos([
          "Gmail API integration",
          "Summarization pipeline",
          "Read/ignore pattern learning",
          "Conversational preference interface",
          "Extension UI popup",
        ]),
      },
      {
        id: "form-reader",
        name: "Form Reader",
        needBehind: "Long forms are exhausting, especially when you don't understand half the fields.",
        description:
          "An AI extension that reads long forms out loud and explains them to you as you go. You can ask questions about parts you don't understand, and fill out the whole form by speaking instead of typing.",
        techStack: [
          "Chrome extension",
          "DOM-parsing for form fields",
          "Claude API for explanation",
          "browser Speech-to-Text/Text-to-Speech APIs",
        ],
        todos: todos([
          "Form field detection and parsing",
          "Text-to-speech read-out",
          "In-context Q&A about fields",
          "Voice-to-field filling",
          "Extension UI",
        ]),
      },
      {
        id: "fact-check-extension",
        name: "Fact-Check Extension",
        needBehind:
          "Every scroll through social media is a minefield of unverified claims. I want to know how true something is before I believe it or share it.",
        description:
          "An extension that fact-checks every social media post you come across, running deep research on the content to surface how true it actually is.",
        techStack: [
          "Chrome extension",
          "web search + retrieval pipeline",
          "Claude API for claim extraction and synthesis",
          "source credibility scoring",
        ],
        todos: todos([
          "Post/claim detection on major platforms",
          "Research pipeline (search + source retrieval)",
          "Claim verification and confidence scoring",
          "Inline UI overlay on posts",
        ]),
      },
      {
        id: "campus-map",
        name: "Campus Map",
        needBehind:
          "Every spot on campus mapped — because I've absolutely been lost looking for a professor's office or a specific lab before.",
        description:
          "A campus map in both 2D and 3D. A chatbot that, given a description like \"a quiet spot to read, somewhere peaceful,\" suggests real places on campus. Every building mapped in 3D — ask the chatbot for a professor's office and hours, then get guided step by step through the building to find it.",
        techStack: [
          "React Three Fiber for 3D building models",
          "Mapbox/Leaflet for 2D layer",
          "Claude API for the recommendation/navigation chatbot",
          "Postgres for building + office data",
        ],
        todos: todos([
          "2D campus map base layer",
          "3D building models (starting with a few key buildings)",
          "\"Find a spot\" recommendation chatbot",
          "Professor/office lookup + in-building navigation",
          "Office hours data integration",
        ]),
      },
      {
        id: "socratic-tutor",
        name: "Socratic Tutor",
        needBehind: "Based on the way the best tutors teach — not spoon-feeding answers, but pulling understanding out of you.",
        description:
          "An AI chatbot that acts like a real tutor without needing heavy prompting. Say the topic you're learning, and it gives you leveled explanations — from child-simple to advanced — then asks you to explain it back and assesses your explanation. It has a math keyboard for formulas, supports speech and handwriting input, quizzes you with feedback based on the science of learning, and classifies what kind of knowledge you're building (factual, procedural, etc.) to suggest the right way to practice. Can even turn concepts into songs to help you remember. Tracks grades and can issue a certificate more trustworthy than most.",
        techStack: [
          "React + Vite",
          "Claude API for tutoring logic and Socratic prompting",
          "math input via MathQuill/KaTeX",
          "handwriting recognition for iPad",
          "TTS/STT for voice",
          "Postgres for progress and certificates",
        ],
        todos: todos([
          "Topic intake + leveled explanation engine",
          "Socratic \"explain it back\" + assessment flow",
          "Quiz engine with spaced-repetition feedback",
          "Math keyboard + handwriting input",
          "Knowledge-type classification (factual/procedural/etc.)",
          "Song-based memory aids",
          "Grading + certificate system",
        ]),
      },
      {
        id: "media-journal",
        name: "Media Journal",
        needBehind:
          "A place to log everything I've watched and read, and actually write down why I liked it — not just star ratings.",
        description:
          "An online journal for every movie, show, and book you've watched or read. Write comments and reflections on each — what you liked, why it stuck with you — and see what others think too. Search a title and get poster/cover art to identify it. Based on your journal entries, likes, and searches, the app recommends what to watch or read next — like a Pinterest for your taste.",
        techStack: [
          "React + Vite",
          "Tailwind",
          "TMDB/Google Books API for poster/cover search",
          "Postgres for journal entries",
          "recommendation engine built on entry content + likes",
        ],
        todos: todos([
          "Title search with poster/cover matching",
          "Journal entry creation (comments, likes)",
          "Public/shared journal view",
          "Recommendation engine",
          "Social following/likes feed",
        ]),
      },
      {
        id: "skill-tree",
        name: "Skill Tree",
        needBehind:
          "Built for a student club — when you're working on a project, you should be able to find exactly who in the group has the skill you need.",
        description:
          "An app that connects programmers within a group, like a student club, shown as a tree. Each person is listed with their specific skills — languages, frameworks, libraries. If you're working on a project, find and contact whoever has the skills you need. People update their own skills, and the tree structure branches by CS specialization. Built mainly for campus level, but also hosts alumni for advice on internships and job applications.",
        techStack: [
          "React + Vite",
          "D3.js for the tree visualization",
          "Postgres for member/skill data",
          "auth for campus + alumni accounts",
        ],
        todos: todos([
          "Skill tree visualization by specialization",
          "Member profiles with editable skills",
          "Search/filter by skill",
          "Alumni accounts + mentorship requests",
          "Contact/connect flow",
        ]),
      },
      {
        id: "clev",
        name: "Clev",
        needBehind: "Kitchens run out of things mid-shift, and the rest of the team doesn't always know until it's too late.",
        description:
          "An app that lets the kitchen know the moment a station runs out of an item. Includes a map showing the location of every station so restocking is fast and clear.",
        techStack: [
          "React Native or lightweight PWA for kitchen tablets",
          "real-time backend (WebSockets)",
          "station map UI",
        ],
        todos: todos([
          "Station inventory alert system",
          "Real-time notifications to kitchen staff",
          "Station location map",
          "Restock confirmation flow",
        ]),
      },
      {
        id: "smart-to-do",
        name: "Smart To-Do",
        needBehind: "Most to-do apps just hold a list. I want one that actually understands my time and habits.",
        description:
          "An AI-powered to-do list and scheduling app with smart task prioritization, deadline awareness, and habit + productivity insights.",
        techStack: [
          "React + Vite",
          "Claude API for prioritization logic",
          "calendar API integration",
          "Postgres for tasks and habit tracking",
        ],
        todos: todos([
          "Task creation + deadline tracking",
          "Smart prioritization engine",
          "Calendar sync",
          "Habit/productivity insights dashboard",
        ]),
      },
      {
        id: "whitman-voice",
        name: "Whitman Voice",
        needBehind: "Campus needs a real channel for feedback — one that doesn't disappear into an inbox nobody checks.",
        description:
          "A student feedback web app for Whitman College, with anonymous and non-anonymous submission options. A community-oriented, civic-tech style platform for raising campus issues, suggestions, and concerns.",
        techStack: ["React + Vite", "Tailwind", "Postgres for submissions", "moderation dashboard for relevant campus offices"],
        todos: todos([
          "Submission form (anonymous + named)",
          "Issue categorization",
          "Public feed of submissions",
          "Admin/moderation dashboard",
          "Status tracking (open, in progress, resolved)",
        ]),
      },
      {
        id: "vocab-builder",
        name: "Vocab Builder",
        needBehind:
          "Learning a language sticks better when you build your own list from words you actually encounter, not a generic deck.",
        description:
          "An iOS app for learning vocabulary. Select a word, phrase, or idiom and add it to your list. The app shows definitions, generates flashcards, and asks you to write practice sentences with feedback on your grammar. Once you've built up enough words, it asks you to write a full story using them.",
        techStack: [
          "Swift/SwiftUI",
          "Claude API for definitions, sentence feedback, and story prompts",
          "on-device storage (Core Data) for vocab lists and flashcards",
        ],
        todos: todos([
          "Word/phrase save + definition lookup",
          "Flashcard review system",
          "Sentence-writing practice with grammar feedback",
          "Story-writing milestone mode",
        ]),
      },
    ],
  },

  contact: {
    email: "pmm430@lehigh.edu",
    phone: "+1 509 360 4942",
    social: [
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/mulikuzap/"
      },
      {
        label: "GitHub",
        href: "https://github.com/Patrick948-stack"
      }
    ]
  },

  writing: {
    title: "Latest Writing",
    subtitle: "Notes on physics, data visualization, and AI research.",
  },
};

// Text already written above wins over the dossier text.
seed.portfolio.items = seed.portfolio.items.map((item) => ({ ...dossiers[item.id], ...item }));

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL is not set. Add it to .env.local first.");
    process.exit(1);
  }

  const client = new Client({
    connectionString,
    ssl: connectionString.includes("sslmode=disable") ? false : { rejectUnauthorized: false },
  });

  await client.connect();
  try {
    for (const [key, data] of Object.entries(seed)) {
      const result = await client.query(
        `insert into site_content (key, data) values ($1, $2)
         on conflict (key) do nothing
         returning key`,
        [key, JSON.stringify(data)]
      );
      console.log(
        result.rows.length > 0
          ? `Seeded "${key}".`
          : `Skipped "${key}" — already has content.`
      );
    }
  } finally {
    await client.end();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
