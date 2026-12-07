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
  /* ── Zavre: full case study ─────────────────────────────────────────────
     Branding & packaging are Yuliia Hrabynska's work (credited below).
     EDIT "role" and the "my part" section so they describe exactly what you made. */
  { title: "Zavre Skincare", client: "Zavre", year: "2026", role: "Motion design",
    image: "assets/zavre/foam-hero.webp",
    // thumbnail motion: cycles these with a striped wipe; badge = spinning starburst sticker
    thumb: {
      slides: ["assets/zavre/foam-hero.webp", "assets/zavre/lotion-lineup.webp", "assets/zavre/foam-sink.webp", "assets/zavre/foam-shoulder.webp"],
      interval: 3200,
      stripes: ["#1f5c17", "#2f8a22"],
      badge: { text: "new", color: "#f6b9df", ink: "#1f5c17" },
    },
    motif: "type", word: "ZAVRE", colors: ["#1f5c17", "#f6b9df", "#c8ecf2"],
    brief: "Zavre is a skincare brand that makes everyday care feel simple, enjoyable and personal, made for people finding their own rhythm rather than chasing a perfect routine.",
    did: "I worked on the motion side of the project, bringing the identity's stripes, starbursts and vertical wordmark into movement.",
    caseStudy: {
      tagline: "Everyday care with a little extra attitude.",
      sections: [
        { h: "the brand", p: "Zavre brings cleansing, hydration and nourishment for face and body into one collection that fits everyday life. From a refreshing morning cleanse to a quiet evening ritual, every product has a place in a routine you make your own. The tone is relaxed and confident: some days call for the full routine, others just the essentials." },
        { h: "the identity", p: "A bold, rounded wordmark set vertically so the name runs the full height of every pack. Deep green stripes give the range a confident, almost retro shelf presence, lifted by candy pink, a soft ice blue and a buttery cream. Starburst icons and short benefit lines (cleanses · refreshes · softens) keep each pack friendly and easy to read." },
        { h: "the range", p: "A Rice Extract & Lotus Cleansing Foam and an Oat & Cupuaçu Daily Body Lotion, plus a striped mailer box that greets you with “Just Open” and the line “Your daily dose of care with a little extra attitude.” The system carries through to merch like the pink-on-green cap." },
        { h: "my part", p: "I worked on the motion for Zavre, translating the identity into movement: the stripes, the starbursts and the vertical wordmark, so the brand feels as playful moving as it does on the shelf." },
      ],
      palette: [
        { name: "zavre green", hex: "#1f5c17" },
        { name: "stripe green", hex: "#2f8a22" },
        { name: "candy pink", hex: "#f6b9df" },
        { name: "ice blue", hex: "#c8ecf2" },
        { name: "butter cream", hex: "#f1ebc6" },
      ],
      gallery: [
        { src: "assets/zavre/mailer-and-model.webp", alt: "Striped Zavre mailer boxes beside a model holding the Cleansing Foam", span: "full" },
        { src: "assets/zavre/lotion-lineup.webp", alt: "Four Zavre Daily Body Lotion tubes in a row", span: "full" },
        { src: "assets/zavre/foam-sink.webp", alt: "Zavre Cleansing Foam on a pale blue sink", span: "half" },
        { src: "assets/zavre/foam-shoulder.webp", alt: "Zavre Cleansing Foam balanced on a shoulder", span: "half" },
        { src: "assets/zavre/foam-and-cap.webp", alt: "Cleansing Foam held up to the light, and a green Zavre cap", span: "full" },
        { src: "assets/zavre/range-in-hand.webp", alt: "Lotion and foam held together, and lotion being squeezed", span: "full" },
      ],
      credits: [
        { role: "Branding & packaging design", name: "Yuliia Hrabynska", href: "https://www.behance.net/60d5d0ce" },
        { role: "Motion design", name: "Zahid" },
      ],
      link: { label: "see the full project on Behance", href: "https://www.behance.net/gallery/258480899/Zavre-Skincare-Branding-Packaging-Design" },
    } },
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
