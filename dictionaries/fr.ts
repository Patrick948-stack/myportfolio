import type { Dictionary } from "./en";

// Names of projects, tools, and organizations stay as they are. Sentences are
// worded to avoid masculine and feminine forms wherever they describe a person.
export const fr: Dictionary = {
  site: {
    title: "Patrick Mulikuza — Génie mécanique et logiciel",
    description:
      "Études de génie mécanique à Lehigh University. Découvrez les projets de Patrick Mulikuza en robotique, conception mécanique, instrumentation et logiciel.",
  },
  switchLanguage: "Switch to English",
  inEnglish: "(en anglais)",
  labeled: (label, detail) => `${label} : ${detail}`,

  tracks: {
    mechanical: {
      title: "Génie mécanique et physique",
      navLabel: "Mécanique et physique",
      description: "Des systèmes télescopiques, des drones autonomes et du travail de laboratoire. Du premier dessin technique aux essais en simulation.",
      switchTo: "Passer au côté mécanique et physique",
      allProjects: "Projets de mécanique et de physique",
    },
    software: {
      title: "Génie logiciel",
      navLabel: "Logiciel",
      description: "Des applications web pour les étudiants, des outils pour un laboratoire de physique et des simulateurs pour des équipes de robots.",
      switchTo: "Passer au côté logiciel",
      allProjects: "Projets logiciels",
    },
  },

  menu: {
    main: "Navigation principale",
    label: "Menu",
    open: "Ouvrir le menu",
    close: "Fermer le menu",
    logo: "Patrick Mulikuza, accueil",
    sound: "Effets sonores",
    home: "Accueil",
    start: "Début",
    about: "À propos",
    experience: "Parcours",
    projects: "Projets",
    research: "Recherche",
    contact: "Contact",
    writing: "Articles",
  },

  hero: { choose: "Choisir un côté de mon travail" },
  trackHero: { resume: "Voir mon CV", projects: "Découvrir mon travail" },
  about: { title: "À propos de moi" },

  experience: {
    title: "Parcours",
    work: "Expérience",
    education: "Formation",
    skills: "Compétences",
    visit: "Voir le site",
    visitName: (name) => `Voir le site : ${name}`,
  },

  orbit: { play: "Animer les projets", pause: "Arrêter le mouvement des projets" },

  work: {
    title: "Mes projets",
    of: "sur",
    filter: "Filtrer les projets",
    all: "Tous",
    none: "Aucun projet dans cette section pour le moment.",
    list: "Projets",
    previous: "Projet précédent",
    next: "Projet suivant",
    pause: "Pause",
    play: "Lecture",
    seeDossier: "Voir le dossier",
    openDemo: "Ouvrir la démo",
    openDemoFor: (title) => `Ouvrir la démo : ${title}`,
    viewProject: "Voir le projet",
  },

  dossier: {
    label: "Dossier",
    years: "Années",
    role: "Rôle",
    status: "État",
    disciplines: "Domaines",
    stack: "Outils",
    problem: "Problème",
    approach: "Démarche",
    result: "Résultat",
    moreImages: "Autres images",
    fullSize: "(s’ouvre en grand dans un nouvel onglet)",
    moreProjects: "Autres projets",
    previous: "Précédent",
    next: "Suivant",
    playClip: "Lire la vidéo",
    pauseClip: "Mettre la vidéo en pause",
  },

  tags: {
    "Mechanical design": "Conception mécanique",
    Physics: "Physique",
    Instrumentation: "Instrumentation",
    Simulation: "Simulation",
    Research: "Recherche",
    Electronics: "Électronique",
    "Web apps": "Applications web",
    AI: "IA",
    Data: "Données",
  },

  station: {
    title: "Pliez-la vous-même",
    intro: "Faites tourner le modèle 3D, puis repliez-le. C’est une étude de conception : rien n’a été construit ni testé sous charge.",
    open: "Ouvrir le modèle 3D",
    frame: "Modèle 3D interactif de la station pliante de tractions et de dips",
  },

  robots: {
    title: "Lancez une équipe de robots",
    intro:
      "Des robots qui ne peuvent pas se parler finissent par cartographier deux fois le même terrain. Changez leur portée de communication et observez les cases orange, que plus d’un robot a dû découvrir. Maintenez le doigt ou la souris sur la carte pour appeler l’équipe.",
    map: (count) => (count === 1 ? "Carte explorée par 1 robot" : `Carte explorée par ${count} robots`),
    range: "Portée de communication",
    cells: (count) => (count < 2 ? `${count} case` : `${count} cases`),
    count: "Robots",
    restart: "Recommencer",
    mapped: "Carte couverte",
    percent: (value) => `${value} %`,
    repeated: "Découvertes en double",
    note: "Une illustration simplifiée, pas le simulateur de recherche.",
  },

  everest: {
    title: "Faites tourner l’Everest",
    intro: "Une carte du relief en 3D que j’ai réalisée à l’Immersive Stories Lab de Whitman. Cliquez ou appuyez dessus, puis faites-la glisser pour la tourner, et défilez ou pincez pour zoomer.",
    loading: "Chargement du relief…",
    axis: "Altitude (m)",
  },

  services: { title: "Ce que je fais" },

  research: {
    title: "Recherche et écrits",
    read: "Lire le document",
    papers: {
      "astro-agent": {
        tag: "IA",
        description:
          "Propose un système d’IA à plusieurs agents pour faire face au flot de nouveaux articles d’astronomie. Il extrairait les paramètres physiques des articles et les comparerait à des catalogues officiels comme SIMBAD et Gaia, afin de signaler les écarts et de repérer les découvertes bien plus vite qu’une lecture manuelle.",
      },
      "cell-phone-radiation": {
        tag: "Physique",
        description:
          "Cherche à savoir si le rayonnement des téléphones et des antennes-relais présente un risque de cancer, et conclut que les signaux non ionisants n’ont pas assez d’énergie pour endommager les cellules. Nos appareils nous exposent davantage que des antennes éloignées, mais les deux restent bien en dessous des limites légales.",
      },
      "crazy-bounces": {
        tag: "Physique",
        description:
          "Utilise la mécanique newtonienne pour expliquer pourquoi une balle de tennis posée sur un ballon de basket rebondit à près de sept fois sa hauteur de chute. Compare les prédictions théoriques à des expériences réelles et tient compte des pertes d’énergie et du décalage entre les chocs.",
      },
      "power-privilege": {
        tag: "Réflexion",
        description:
          "Relie une conférence sur le nettoyage ethnique aux inégalités systémiques en physique. J’y explore l’« effet Matilda », l’effacement historique des contributions scientifiques des femmes, et je soutiens que même un domaine fondé sur la vérité objective doit activement défaire des privilèges sociaux bien ancrés.",
      },
      "relativistic-photography": {
        tag: "Physique / Informatique",
        description:
          "Utilise des simulations en Python pour montrer à quoi ressemblerait un livre se déplaçant à 95 % de la vitesse de la lumière. Au lieu de paraître simplement comprimé, l’objet semble tordu à cause de l’effet Terrell-Penrose.",
      },
      "diffraction-metrology": {
        tag: "Physique",
        description:
          "Montre comment la nature ondulatoire de la lumière permet de mesurer sans contact le diamètre d’un cheveu. Avec des lasers rouge et vert et le principe de Babinet, les deux longueurs d’onde ont donné des résultats cohérents, ce qui confirme que la métrologie par diffraction est une technique fiable et de haute précision.",
      },
      "electric-fields": {
        tag: "Physique",
        description:
          "Modélise les molécules d’eau comme des dipôles électriques pour calculer les forces invisibles qui assurent la cohésion de l’eau liquide et expliquer pourquoi la glace, l’eau et la vapeur se comportent si différemment. Conclut que, lorsque les charges s’équilibrent, leur influence disparaît presque aussitôt au-delà de la surface d’un matériau.",
      },
    },
  },

  comingNext: {
    title: "À venir",
    intro: "Des projets que j’aimerais réaliser ensuite. Choisissez-en un pour voir le plan.",
    list: "Projets prévus",
    close: "Fermer",
    need: "Pourquoi",
    description: "L’idée",
    stack: "Outils envisagés",
    plan: "Plan",
    steps: (done, total) => (done ? `${done} étapes sur ${total} terminées` : `${total} étapes`),
    done: "terminé",
  },

  contact: {
    title: "Me contacter",
    resume: "Télécharger mon CV",
    name: "Votre nom",
    email: "Votre e-mail",
    message: "Votre message",
    submit: "Envoyer",
    sent: "Envoyé",
    retry: "Réessayer",
    madeWith: "Fait avec",
    by: "par Patrick Mulikuza",
  },

  commands: {
    open: "Ouvrir le menu de commandes",
    search: "Rechercher",
    title: "Menu de commandes",
    placeholder: "Aller à une section ou lancer une commande…",
    none: (query) => `Aucune commande ne correspond à « ${query} »`,
    shortcuts: "Raccourcis clavier",
    keys: {
      enter: "Entrée",
      esc: "Échap",
      openMenu: "Ouvrir le menu de commandes",
      move: "Parcourir les résultats",
      run: "Lancer la commande choisie",
      closePanel: "Fermer le panneau ouvert",
      toggle: "Afficher ou masquer ces raccourcis",
    },
    list: {
      home: { label: "Aller à l’accueil", hint: "Page de départ" },
      mechanical: { label: "Aller à Génie mécanique et physique", hint: "Conceptions, robots et travail de laboratoire" },
      software: { label: "Aller à Génie logiciel", hint: "Applications web, outils et simulateurs" },
      about: { label: "Aller à À propos", hint: "Qui je suis" },
      experience: { label: "Aller au parcours", hint: "Expérience, formation et compétences" },
      portfolio: { label: "Aller aux projets", hint: "Mes réalisations" },
      robots: { label: "Lancer une équipe de robots", hint: "Démo interactive sur la communication" },
      station: { label: "Plier la station de tractions", hint: "Modèle 3D interactif" },
      viz: { label: "Explorer le mont Everest", hint: "Carte du relief interactive en 3D" },
      research: { label: "Aller à Recherche et écrits", hint: "Documents et réflexions" },
      blog: { label: "Aller aux articles", hint: "Articles choisis et billets" },
      contact: { label: "Aller au contact", hint: "M’écrire" },
      mute: { label: "Couper les effets sonores", hint: "Sons de l’interface" },
      unmute: { label: "Activer les effets sonores", hint: "Sons de l’interface" },
      resumeMechanical: { label: "Ouvrir le CV mécanique (en anglais)", hint: "PDF" },
      resumeSoftware: { label: "Ouvrir le CV logiciel (en anglais)", hint: "PDF" },
      github: "Ouvrir GitHub",
      linkedin: "Ouvrir LinkedIn",
      email: "Écrire à Patrick",
    },
  },

  blog: {
    metaTitle: "Articles — Patrick Mulikuza",
    metaDescription: "Les articles de Patrick Mulikuza pour Whitman College, et des notes sur la physique, les données et le logiciel.",
    title: "Articles",
    featured: "Articles choisis",
    featuredIntro: "Des articles que j’ai écrits pour Whitman College sur ses étudiants, ses clubs et ses cours, et quelques-uns sur moi.",
    filter: "Filtrer les articles",
    all: "Tous",
    minutes: (count) => `${count} min de lecture`,
    readOnSite: "Lire sur le site",
    viewAll: "Voir tous les billets",
    share: "Partager",
    copyLink: "Copier le lien",
    shareOnX: "Partager sur X",
    shareOnLinkedIn: "Partager sur LinkedIn",
    topics: {
      "Personal stories": "Récits personnels",
      "Campus life": "Vie de campus",
      "Careers & research": "Carrières et recherche",
      "Creative work": "Création",
    },
    stories: {
      "frisbee-fanatic": { summary: "J’avais abandonné tous les sports. Puis une équipe de frisbee très patiente m’a mis la main dessus.", date: "" },
      neuroscientist: {
        summary: "Le parcours de Sofia Del Fiol, d’un premier cours de chimie à la présentation de recherches sur l’épilepsie dans un congrès national.",
        date: "Printemps 2026",
      },
      "roll-modelz": {
        summary: "Deux jeunes diplômés ont tourné un documentaire sur un club de lowriders de Walla Walla et gagné sa confiance à force de présence.",
        date: "Hiver 2026",
      },
      "ultimate-clubs": {
        summary: "Les deux équipes d’ultimate racontent les matchs disputés, les danses à la mi-temps et l’accueil des débutants.",
        date: "Avril 2026",
      },
      "med-school": {
        summary: "À quoi ressemblent quatre années de préparation aux études de médecine, à travers l’histoire de Marika Cartier, en dernière année.",
        date: "Mars 2026",
      },
      "puzzle-room": {
        summary: "Dans les coulisses d’un projet où des étudiants transforment un bâtiment en univers d’énigmes et de contes de fées pour Halloween.",
        date: "Décembre 2025",
      },
      seattle: {
        summary: "Recherche sur le cancer, travail associatif et collections d’art : ce qu’un été à Seattle a appris aux stagiaires.",
        date: "Décembre 2025",
      },
      "career-advisor": {
        summary: "De mon premier entretien blanc, passé à transpirer, à l’aide que j’apporte aux autres étudiants pour préparer le leur.",
        date: "",
      },
      "study-abroad": {
        summary: "Une douzaine d’étudiants racontent leurs études à l’étranger, du stress des valises à la tristesse du départ, surtout avec leurs propres mots.",
        date: "2025",
      },
      "first-year-seminars": {
        summary: "Des monstres, James Baldwin et la façon dont le cerveau apprend : un tour des cours proposés en première année.",
        date: "Juin 2025",
      },
      goldwater: {
        summary: "Deux étudiants en chimie ont remporté une bourse nationale de recherche pour leur travail sur de minuscules cristaux.",
        date: "Mai 2025",
      },
      "ultimate-nationals": {
        summary: "Les deux équipes d’ultimate ont tout gagné à leurs tournois régionaux. Prochaine étape : le championnat national à Burlington, dans l’État de Washington.",
        date: "Mai 2025",
      },
      "mayo-clinic": {
        summary: "Deux étudiants partent en Floride pour dix semaines de recherche sur les maladies du cerveau et les anticorps.",
        date: "Avril 2025",
      },
      "black-history-month": {
        summary: "Conférences d’histoire, poésie, art et atelier de soins capillaires : un mois sur le campus et les groupes qui l’ont organisé.",
        date: "Février 2025",
      },
    },
  },

  notFound: {
    postTitle: "Cet article n’existe pas",
    postText: "Il a peut-être été retiré ou renommé, ou n’a jamais existé. Revenez à la liste des articles pour trouver autre chose.",
    postLink: "Retour aux articles",
    pageTitle: "Cette page n’existe pas",
    pageText: "L’adresse contient peut-être une faute, ou la page a changé de place.",
    pageLink: "Retour à l’accueil",
  },
};
