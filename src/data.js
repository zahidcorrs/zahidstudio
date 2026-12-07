/* ════════════════════════════════════════════════════════════
   EDIT ME — everything you'll want to change lives in this file.

   • Put videos/images in  public/assets/  and reference them as
     "assets/my-film.mp4"  (no leading slash).
   • Each project: set  video  (muted loop in the tile, with controls on
     the project page) and/or  image  (still / video poster).
     Leave both empty to keep the animated placeholder.
   • Short, light loops work best in the grid (5–10 s, 720p H.264 MP4, < 4 MB).
   ════════════════════════════════════════════════════════════ */

export const CONFIG = {
  name: "zahid", // shown top-left
  title: "motion & interaction designer",
  links: [ // the "contact me" menu
    { label: "email", href: "mailto:hello@yourdomain.com" },
    { label: "resume", href: "#" },
    { label: "linkedin", href: "https://www.linkedin.com/" },
    { label: "behance", href: "https://www.behance.net/" },
    { label: "vimeo", href: "https://vimeo.com/" },
    { label: "instagram", href: "https://www.instagram.com/" },
  ],
};

/* motif + colors only drive the animated placeholder used when no media is set.
   motifs: orbit · bars · type · blob · grid · sun · frame                       */
export const PROJECTS = [
  { title: "Brand launch film", client: "Client name", year: "2025", role: "Motion direction · animation",
    motif: "sun", word: "LAUNCH", colors: ["#ff5b2e", "#ffd23f", "#111111"],
    brief: "A global launch needed one film that could explain a new product in under a minute, in any language.",
    did: "Led the creative from script to final render: storyboards, style frames, animation and edit. Built a modular cut-down system for social." },
  { title: "Product explainer", client: "Client name", year: "2025", role: "Animation · storytelling",
    motif: "frame", colors: ["#2c5bff", "#ffffff", "#a8f0ff"],
    brief: "A complex technical product that people struggled to understand from a spec sheet.",
    did: "Turned the core idea into a simple visual metaphor and animated it into a 90-second explainer." },
  { title: "Kinetic type series", client: "Personal", year: "2024", role: "Type animation",
    motif: "type", word: "TIMING", colors: ["#f4efe6", "#111111", "#ff4d6d"],
    brief: "An ongoing study in rhythm: how far can timing alone carry a message?",
    did: "A series of short typographic loops, each built around a single word and a single beat." },
  { title: "Title sequence", client: "Client name", year: "2024", role: "Design · animation · edit",
    motif: "bars", colors: ["#121212", "#ffb000", "#ff5b2e"],
    brief: "Opening titles that set the tone in the first ten seconds.",
    did: "Designed and animated the sequence, cut to music, and delivered masters for broadcast and web." },
  { title: "Social campaign", client: "Client name", year: "2024", role: "Motion graphics · team lead",
    motif: "blob", colors: ["#ffd6e8", "#ff4fa3", "#7a5cff"],
    brief: "A multi-market campaign with dozens of assets in every format.",
    did: "Set the motion language, led a small team through production and kept quality consistent across every deliverable." },
  { title: "UI motion system", client: "Client name", year: "2024", role: "Interaction design · prototyping",
    motif: "grid", colors: ["#0f1e17", "#3ecf8e", "#e6ff70"],
    brief: "An app that felt stiff and inconsistent from screen to screen.",
    did: "Defined easing, durations and transition patterns, then prototyped them so engineering could build them exactly." },
  { title: "AI-assisted music video", client: "Personal / experimental", year: "2025", role: "Direction · gen-AI workflow · edit",
    motif: "orbit", colors: ["#14112b", "#b78cff", "#ff7ab6"],
    brief: "How can generative AI speed up exploration without losing an authored point of view?",
    did: "Built a pipeline mixing generative imagery with hand-animated After Effects compositing, finished and graded by hand." },
  { title: "Data story", client: "Client name", year: "2023", role: "Motion graphics",
    motif: "bars", colors: ["#eaf3ff", "#1f6fff", "#ff8a3d"],
    brief: "A report full of numbers that needed to become a story people would actually watch.",
    did: "Wrote the narrative arc, designed the charts and animated them so each figure lands on the beat." },
  { title: "Logo animation pack", client: "Various", year: "2023", role: "Animation",
    motif: "orbit", colors: ["#fff4d6", "#111111", "#ff5b2e"],
    brief: "Brand marks that needed to move with the personality of each brand.",
    did: "A collection of logo reveals and idents, each with its own timing language." },
  { title: "Event visuals", client: "Client name", year: "2023", role: "Visuals · screen content",
    motif: "sun", word: "LIVE", colors: ["#111111", "#3ecf8e", "#ffffff"],
    brief: "Large-format screen content for a live event.",
    did: "Designed looping stage visuals and transitions, built to run reliably for hours." },
  { title: "Interactive installation", client: "Master's project", year: "2023", role: "Creative technology · research",
    motif: "grid", colors: ["#f1f1f1", "#111111", "#ff4d6d"],
    brief: "Interaction design research into how people respond to motion in physical space.",
    did: "Researched, prototyped and built an installation where movement drives the animation, then tested it with real visitors." },
  { title: "Documentary edit", client: "Client name", year: "2022", role: "Video editing · motion graphics",
    motif: "type", word: "STORY", colors: ["#1b1b1b", "#f4efe6", "#ffb000"],
    brief: "Hours of interview footage that had to become a focused short documentary.",
    did: "Shaped the story in the edit, designed lower-thirds and supporting graphics, and finished colour and sound." },
];

/* Photos for the scrolling columns on the "about me" page (add src: "assets/me-1.jpg") */
export const ABOUT_PHOTOS = [
  { label: "on set", motif: "blob", colors: ["#ffd23f", "#ff5b2e", "#111"] },
  { label: "the studio", motif: "orbit", colors: ["#2c5bff", "#a8f0ff", "#fff"] },
  { label: "storyboards", motif: "grid", colors: ["#f4efe6", "#111", "#ff4d6d"] },
  { label: "travel", motif: "frame", colors: ["#3ecf8e", "#e6ff70", "#0f1e17"] },
  { label: "the team", motif: "bars", colors: ["#b78cff", "#ff7ab6", "#14112b"] },
  { label: "after hours", motif: "sun", word: "MOTION", colors: ["#ffb000", "#121212", "#ff5b2e"] },
];
