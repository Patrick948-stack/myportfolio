// Dossier text for each project, by project id. Fresh installs get it through
// seed-site-content.mjs. An existing site gets it through fill-project-dossiers.mjs.
//
// `unconfirmed` lists fields Patrick still has to check, such as years that were
// only guessed from commit dates. They are never written anywhere. Once a field
// is right, take its name off the list.
export const drafts = {
  "telescoping-pull-up-station": {
    years: "2026",
    role: "Designer, personal project",
    status: "Design study, not built",
    stack: ["CAD", "Python frame model", "Hand calculations"],
    problem:
      "My gym closed over winter break and I had nowhere to do pull-ups. I wanted a bar I could set up in my room or outside in a couple of minutes, then fold up and put away just as fast. It had to stand on its own and hold a person safely.",
    approach:
      "I went through four versions, from a kit of loose tubes to a frame that folds like a table. Almost every fix made it heavier, up to 70.7 kg in version three. The big drop came from changing how the load travels: in version four, slings carry the dip load up to the hubs, so the legs are mostly pushed along their length instead of bent.",
    result:
      "The current design has an estimated weight of 25.4 kg and folds to 750 × 390 × 225 mm. It has a 3D model you can fold yourself and 13 drawing sheets. Nothing has been built or loaded, no engineer has reviewed it, and every number is an estimate from a model or a hand calculation. My main lesson was that passing a stress check doesn’t make a design safe, because the check only covers the loads I thought of.",
    gallery: [
      { src: "/images/projects/pullup-unfold.mp4", alt: "The 3D model unfolding from a flat bundle into a standing frame", caption: "From storage to standing" },
      { src: "/images/projects/pullup-folded.webp", alt: "The station folded into a compact bundle of tubes with orange brackets", caption: "Folded for storage" },
      { src: "/images/projects/pullup-hub.webp", alt: "Close view of the orange hub where the legs meet the pull-up bar", caption: "The hub that joins the bar and the legs" },
      { src: "/images/projects/pullup-versions.webp", alt: "Four frames side by side: version 1 at 21.6 kg, version 2 at 40 kg, version 3 at 70.7 kg, and version 4 at 25.4 kg", caption: "The four versions, with estimated weights" },
      { src: "/images/projects/pullup-weight.webp", alt: "Bar chart of the estimated weight at each design step, peaking at 70.7 kg and ending at 25.4 kg", caption: "How the estimated weight climbed, then dropped" },
    ],
  },

  "uni-app-tracker": {
    years: "2026",
    role: "Designer and developer",
    status: "Live, open source",
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Zustand", "PostgreSQL", "Playwright"],
    problem:
      "I started applying to transfer without a real plan. My essays were scattered across folders, deadlines sat on calendars and sticky notes, and by the third or fourth school I couldn’t tell what to work on next.",
    approach:
      "I built one place for deadlines, recommendations, interviews, essays, and decisions, with a focus mode that narrows everything to one school. I first wrote it in plain JavaScript, then rebuilt it in React and TypeScript. Work is encrypted in the browser before it is saved, and syncing between devices is optional.",
    result:
      "Quill is live and free to use, with a version that keeps everything on your own device. Essays have a version history you can compare and restore. It hasn’t had an independent security audit, and the site says so.",
    gallery: [
      { src: "/images/projects/quill-essays.webp", alt: "The essay editor with a prompt, a draft, and a word count", caption: "Writing an essay" },
      { src: "/images/projects/quill-history.webp", alt: "A calendar of active days beside a before-and-after view of an essay", caption: "Every version of an essay is kept" },
      { src: "/images/projects/quill-agenda.webp", alt: "A dated list of application deadlines, interviews, and decisions", caption: "Every date in one list" },
    ],
  },

  duckpath: {
    years: "2026",
    role: "Designer and developer",
    status: "Live",
    stack: ["Next.js", "React", "Tailwind CSS", "Python", "FastAPI", "SQLAlchemy"],
    problem:
      "Students often guess what to learn before they apply for an internship. The answer is in the job postings, but it’s spread across many of them.",
    approach:
      "Prereq reads several postings for one kind of internship, counts how many ask for each skill, and puts the skills in learning order. Every skill quotes the sentence it came from, and a skill with no matching sentence is left out. The first version was DuckPath, a Streamlit app I built with a teammate.",
    result:
      "The site is live, and you can open ready-made roadmaps without an account. A roadmap reads up to seven postings, which is a small sample, so each count shows its total. It can still misread a posting, which is why the quotes are there to check.",
    gallery: [
      { src: "/images/projects/prereq-roadmap.webp", alt: "An example roadmap for a mechanical engineering internship", caption: "One of the example roadmaps" },
    ],
  },

  "espi-vibration": {
    years: "2026",
    org: "Hoffman Physics Research Lab, Whitman College",
    role: "Highberg Physics Research Assistant",
    status: "Version 1.0 released",
    stack: ["Python", "PyQt6", "OpenCV", "NumPy", "Matplotlib", "PyVISA"],
    problem:
      "Prof. Kurt Hoffman’s lab uses laser speckle interferometry to see how instrument plates vibrate, down to a fraction of a wavelength of light. The setup ran on LabVIEW, which is proprietary, and the lab wanted open software that anyone could run and change.",
    approach:
      "I wrote a Python desktop app that connects the camera and the signal generator. It steps through a range of frequencies and saves an image at each one, and a separate mode shows the live subtraction for checking focus and alignment. It supports Basler, Allied Vision, and ordinary USB cameras.",
    result:
      "One app now runs a full sweep, from setup to a page of results. There are downloads for Mac and Windows that don’t need Python installed, though the scientific cameras still need their maker’s driver.",
    gallery: [
      { src: "/images/projects/espi-home.webp", alt: "The app’s first screen, with a choice of Monitor Mode or Scan Mode", caption: "The first screen" },
      { src: "/images/projects/espi-scan.webp", alt: "Scan Mode setup, with the camera, frequency range, and capture settings", caption: "Setting up a frequency sweep" },
      { src: "/images/projects/espi-monitor.webp", alt: "Monitor Mode setup, with the camera and capture settings", caption: "Setting up the live view" },
    ],
  },

  "multi-robot-exploration": {
    years: "2026–now",
    org: "Lehigh University",
    role: "Mechanical Engineering Research Intern",
    status: "Ongoing, simulation only",
    stack: ["Python", "NumPy", "SciPy", "pandas", "Matplotlib", "JavaScript"],
    problem:
      "When robots map an unknown place but can only talk at short range, one can end up mapping ground a teammate has already covered. With Prof. Hsuan-Wei Lee, I’m studying how the pattern of who can talk to whom over time affects that wasted work.",
    approach:
      "I built a grid simulator where each robot keeps its own map, heads for the nearest unexplored edge, and shares its map only with robots in range. An experiment runner repeats trials with different team sizes and ranges. A local dashboard replays each run and shows the paths, coverage, and network.",
    result:
      "The simulator, experiment runner, and dashboard work, and the code is being checked against the research plan. There are no research results yet. All of it is simulation, with no physical robots.",
    gallery: [
      { src: "/images/projects/multi-robot-run.mp4", alt: "Four simulated robots exploring a grid, next to the map that one of them has built", caption: "One simulated run: what the team has seen, and what one robot knows" },
      { src: "/images/projects/multi-robot-ranges.webp", alt: "The same map explored with no communication, a range of 6 cells, and unlimited range", caption: "One example map at three ranges. Orange cells were discovered more than once" },
      { src: "/images/projects/multi-robot-repeats.webp", alt: "Four small diagrams showing when a discovery counts as repeated", caption: "What counts as a repeated discovery" },
      { src: "/images/projects/multi-robot-dashboard.webp", alt: "The dashboard replaying a trial on a grid, with a graph below it", caption: "Replaying a trial in the dashboard" },
    ],
  },

  "smart-ipad-stand": {
    years: "2026",
    role: "Designer, personal project",
    status: "Tested in simulation, not built",
    stack: ["Python", "MuJoCo", "NumPy", "Engineering drawings"],
    problem:
      "Setting up my folding iPad stand is always a pain. If the combined center of mass ends up in the wrong place, the whole thing tips over. I wanted to know what it would take to design a stand that finds its own balance.",
    approach:
      "The design weighs the device through four load cells in its feet, works out the balance point, and moves three motorized joints to the steadiest pose at the angle you choose. Worm gears hold each joint without power. I wrote the control program using only what real sensors would measure, then tested it in a physics simulation.",
    result:
      "The stand didn’t fall in any of 246 simulated runs of taps, knocks, slopes, and shoves. A harder shove of about 20 N at the top can still tip it. It hasn’t been built, and at a calculated 3.3 kg it’s heavy, so making it lighter is one of the next steps.",
    gallery: [
      { src: "/images/projects/ipad-balancing.mp4", alt: "A 3D model of the stand moving a tablet through several screen angles", caption: "The 3D model finding its balance at each angle" },
      { src: "/images/projects/ipad-arrangement.webp", alt: "Engineering drawing of the whole stand from the side and front, with a parts list", caption: "General arrangement drawing" },
      { src: "/images/projects/ipad-motion.webp", alt: "Drawing of the stand holding an iPad and a phone at several angles", caption: "Range of motion with a tablet and a phone" },
      { src: "/images/projects/ipad-joint.webp", alt: "Section drawing through the shoulder and elbow joint", caption: "Inside the shoulder and elbow joint" },
      { src: "/images/projects/ipad-tilt-test.webp", alt: "Two charts comparing the stand with its self-adjusting control on and off", caption: "Simulated tests with the control program on and off" },
    ],
  },

  "esp-fly-blimp": {
    years: "2026",
    org: "Personal project, based on Lehigh Swarm Robotics Club’s blimp",
    role: "Frame redesign, simulation, and proposed code fix",
    status: "Tested in simulation, not printed or flown",
    stack: ["C++", "Python", "MuJoCo", "CAD"],
    problem:
      "The club’s blimp is meant to find balloons with its own camera and bump into them, with nobody at the controls. In my simulator, the version of the code I copied missed every time. I wanted to find out why, and to make the frame stiffer.",
    approach:
      "The club wrote the flight code and designed the first frame. I redesigned the frame three times and built a simulator that runs their flight code unchanged. The code could never push the blimp down, but fixing that alone changed nothing. The bigger problem was that it turned toward the next balloon just before reaching the current one.",
    result:
      "With my fix, the simulated blimp hit a single balloon in 27 of 27 flights, compared with 0 of 27 for the original code. I tuned the fix on the same simulator, so that’s a good sign and not proof. It can’t finish a full course yet, nothing has been printed or flown, and the club hasn’t adopted my changes.",
    gallery: [
      { src: "/images/projects/blimp-flight.mp4", alt: "A simulated blimp tracks a red balloon and touches it, while a second one without the fix floats past", caption: "A replay of a simulated flight" },
      { src: "/images/projects/blimp-parts.webp", alt: "Exploded view of the gondola with each part labeled", caption: "What’s inside" },
      { src: "/images/projects/blimp-bend.mp4", alt: "The third and fourth frames bending under the same load, with the movement exaggerated", caption: "Two frames under the same load. The movement is drawn 30 times larger" },
      { src: "/images/projects/blimp-drawing.webp", alt: "Engineering drawing of the whole blimp from the side and front", caption: "General arrangement drawing" },
    ],
  },

  "live-captions": {
    years: "2026",
    role: "Designer and developer",
    status: "Live demo",
    stack: ["JavaScript", "Whisper", "Transformers.js", "Web Speech API", "Playwright"],
    problem:
      "I wanted live captions to help me follow movies.",
    approach:
      "On desktop browsers, the Whisper speech model runs inside the page. iPhones and iPads can’t run it reliably, so the app uses Safari’s built-in speech recognition there. An optional setting sends the text to an AI model to correct misheard words, using your own API key.",
    result:
      "It runs as a single web page with nothing to install.",
  },

  "door-sensor": {
    years: "2026",
    org: "CS 210, Whitman College",
    role: "Bluetooth alerts and documentation, team of three",
    status: "Working prototype",
    stack: ["C++", "ESP32-S3", "Arduino", "Bluetooth Low Energy", "Ultrasonic sensor"],
    problem:
      "Our team wanted the computer science lounge to notice when someone walks in, greet them, and let the people who run the room know.",
    approach:
      "My two teammates built the ultrasonic sensing and the audio. I added the phone alerts. We first tried sending them over Wi-Fi, but the campus firewall blocked requests from the board, so I used Bluetooth, which connects straight to a phone.",
    result:
      "The prototype detects someone in the doorway, plays a message, and sends a numbered alert to a phone. The speaker is too quiet to hear easily. A camera stage was planned but not started.",
    gallery: [
      { src: "/images/projects/door-sensor-build.webp", alt: "The board, sensor, and speaker wired together on a breadboard", caption: "The working prototype" },
      { src: "/images/projects/door-sensor-alerts.webp", alt: "A phone screen listing three alerts that say someone entered the room", caption: "Alerts arriving on a phone" },
    ],
  },

  "skyler-effect": {
    years: "2026",
    org: "Writing class, Lehigh University",
    role: "Writer, designer, and developer",
    status: "Finished class project",
    stack: ["HTML", "CSS", "JavaScript"],
    problem:
      "Audiences often judge a female anti-hero more harshly than a male one who does the same things. I wanted people to check their own judgments instead of only reading about the double standard.",
    approach:
      "I turned the research into a short test. Visitors rate stories with the same kind of offense, some about women and some about men, then see how their own answers compare. The rest of the site covers the evidence across 23 TV shows and what viewers and the industry can do.",
    result:
      "The finished site has a 5-minute and a 10-minute version of the test. Everything runs in the browser, so answers are never sent anywhere.",
    gallery: [
      { src: "/images/projects/skyler-effect-test.webp", alt: "The start of the quick test, with a content note and a timer switch", caption: "Before the quick test begins" },
      { src: "/images/projects/skyler-effect-solutions.webp", alt: "The Solution page, with suggestions for the film and TV industry", caption: "What viewers and the industry can do" },
    ],
  },

  "whitman-ai": {
    years: "2025",
    org: "Whitman College hackathon",
    role: "Front end and campus information",
    status: "Hackathon project, 2nd place",
    stack: ["HTML", "CSS", "JavaScript"],
    approach:
      "I built the front end and organized the campus information. An AI model used that information to answer questions.",
    result: "Our team took 2nd place.",
  },

  "so-what-are-we": {
    years: "2026",
    role: "Designer and developer",
    status: "Live",
    stack: ["Next.js", "TypeScript", "Supabase"],
    problem:
      "College students who have been dating may want different things and not know it. This quiz helps two people compare honest answers before they decide whether to make it official.",
    approach:
      "Each person gets a private link and answers alone, and the shared results unlock only when both have finished. Results are worked out on the server, so your partner’s raw answers to the sensitive questions never reach your browser. Those answers only feed a broad score or a private note to the person who gave them.",
    result:
      "The quiz is live, with no accounts and no email. Couples get a summary, a side-by-side view of the shared answers, and a PDF. There is deliberately no single overall score. It’s meant for reflection, not professional advice.",
    gallery: [
      { src: "/images/projects/so-what-are-we-quiz.webp", alt: "A quiz question about what your partner is looking for, with four answers", caption: "Answering alone" },
      { src: "/images/projects/so-what-are-we-results.webp", alt: "Sample results for two people, with scores by area", caption: "Sample results, once both people finish" },
    ],
  },

  "whitmhack-site": {
    years: "2026",
    org: "ACM Whitman, Whitman College",
    role: "Built the first version",
    status: "Live, maintained by ACM Whitman",
    stack: ["React", "Vite", "Tailwind CSS", "Framer Motion"],
    problem:
      "Whitman’s student hackathon needed a site with its schedule, prizes, and organizers.",
    approach:
      "I built the first version, with a countdown, a digital rain background, and a schedule that follows your scroll. I kept the page text in one file so it could be changed without touching the layout. Classmates later restyled it in Whitman’s colors, improved it on phones, and updated the content.",
    result: "The site is live, and what you see today is the team’s work as well as mine.",
    gallery: [
      { src: "/images/projects/whitmhack-schedule.webp", alt: "The hackathon schedule as a timeline", caption: "The schedule" },
    ],
  },

  "tutor-match": {
    years: "2026",
    role: "Designer and developer",
    status: "Front-end prototype",
    stack: ["JavaScript", "HTML", "CSS"],
    problem:
      "Students need to find a tutor for a specific course, tutors need to manage requests and hours, and someone has to approve the tutors.",
    approach:
      "A request goes automatically to an approved tutor. The app picks the one with the lightest workload, then breaks ties by availability and then GPA. Students, tutors, and admins each have their own view.",
    result:
      "The main steps work with demo data in one browser. There is no server, no real login, and no shared data.",
    gallery: [
      { src: "/images/projects/tutor-match-student.webp", alt: "The student view, with a form to request a tutor for a course", caption: "The student’s view" },
      { src: "/images/projects/tutor-match-tutor.webp", alt: "The tutor view, with a profile and a list of courses to apply for", caption: "The tutor’s view" },
    ],
  },

  "smart-switch-actuator": {
    years: "2026",
    role: "Designer, personal project",
    status: "Control logic simulated, not built",
    stack: ["ESP32", "Arduino C++", "Wokwi"],
    problem:
      "Most smart switches mean rewiring the wall, which you often can’t do in a dorm or a rented apartment. I wanted something that presses the switch you already have.",
    approach:
      "Two small servos sit next to the switch, one to push it up and one to push it down. I’m proving the logic in a free online simulator before buying any parts. The device has no sensor for the switch, so it relies on remembering its last action.",
    result:
      "In simulation, a button press makes the two servos take turns correctly. The bracket, the Bluetooth control, the phone app, and the real hardware don’t exist yet.",
  },

  "mount-everest": {
    years: "2025",
    stack: ["JavaScript", "Plotly.js", "Python", "Rasterio"],
    approach:
      "A short Python script turns a raster elevation file into latitude, longitude, and height. The browser then loads that data and draws the mountain as a 3D surface with Plotly.js.",
    result:
      "You can turn and zoom the mountain in the browser. The elevation data is too large for GitHub, so running it yourself means downloading the data first.",
  },

  compass: {
    years: "2026",
    role: "Solo project",
    status: "Design stage, no working app yet",
    stack: ["Slack Bolt", "Node.js", "Supabase"],
    problem:
      "Students often don’t know who to ask or where to look, so they miss financial aid deadlines and office hours. I designed Compass to help inside Slack, a tool many campuses already use.",
    approach:
      "I planned four features: sourced answers to campus questions, a form to ask staff for help, study partner matching by course, and a card of useful contacts. The assistant is meant to say when it doesn’t know and point to the right office. I started it for the Slack Agent Builder Challenge.",
    result:
      "The public repository has the architecture, the scope, the assistant’s prompt, and made-up sample campus data. It doesn’t contain the app itself.",
  },

  "racial-bias-research": {
    years: "2025",
    org: "Whitman College",
    role: "Independent study with Prof. Pitigala",
    status: "Study designed, not run",
    approach:
      "I read published research on bias in image captioning models, then helped design a study to test for it.",
    result: "The study was designed but never run, so there are no findings to report.",
  },

  "gpa-visualizer": {
    years: "2025–2026",
    stack: ["Python", "Matplotlib", "Turtle"],
    approach:
      "The program asks for each course’s name, credits, and grade, then works out the GPA. Matplotlib draws one chart of how much each course counts and another comparing the grades. Turtle graphics draws the certificate.",
    result: "It works for any number of courses and runs on your own computer.",
    gallery: [
      { src: "/images/projects/gpa-charts.webp", alt: "A bar chart of the GPA for five courses and a pie chart of how much each one counts", caption: "The charts it draws, with made-up courses" },
    ],
  },

  "adrian-portfolio": {
    years: "2026",
    role: "Designer and developer",
    status: "Live",
    stack: ["HTML", "CSS", "JavaScript", "Decap CMS"],
    problem:
      "My friend Adrian works in video, photography, and content strategy. I designed a site to show that work.",
    approach:
      "I started from a YouTube tutorial by MiladiCode and changed it to fit Adrian. I added an experience timeline that wasn’t in the tutorial. I also moved the text and media into separate files and set up an editing page, so Adrian won’t need to touch code.",
    result:
      "The site is live. The editing page is set up in the code but only starts working once the site moves to Netlify.",
  },

  "rose-portfolio": {
    years: "2026",
    role: "Designer and developer",
    stack: ["React", "Vite", "Tailwind CSS"],
    problem:
      "Rosemary is a close friend and a student journalist, and I wanted to give her one place for her reporting, broadcasts, and experience.",
    approach:
      "It was my first React project, so I kept the structure simple. Each section is its own component, and all the text lives in one file. Updating a job or a video means changing only that file.",
    result:
      "I learned how components, props, and a modern build tool fit together.",
  },
};

// Only what is ready to use.
export const dossiers = Object.fromEntries(
  Object.entries(drafts).map(([id, { unconfirmed = [], ...fields }]) => [
    id,
    Object.fromEntries(Object.entries(fields).filter(([name]) => !unconfirmed.includes(name))),
  ])
);
