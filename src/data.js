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
    // email: opens a new Gmail message to this address (in a new tab) and copies the address
    { label: "email", email: "zahidcorrs@gmail.com" },
    { label: "linkedin", href: "https://www.linkedin.com/in/zahid-corrs" },
    { label: "showreel on vimeo", href: "https://vimeo.com/724457057" },
    { label: "instagram", href: "https://www.instagram.com/zahidcorrs9" },
    { label: "mdd profile", href: "https://www.masterdigitaldesign.com/alumni/md-zahidul-hossain" },
    // add your CV as public/assets/cv.pdf, then: { label: "resume", href: "assets/cv.pdf" },
  ],
};

/* motif + colors only drive the animated placeholder used when no media is set.
   motifs: orbit · bars · type · blob · grid · sun · frame · title
   ("title" = big title as the thumbnail: word, kicker, optional play button)

   The first row of the grid is the first 4 projects: showreel, NW32,
   personal project, Zavre — the order a recruiter should see them in.  */
export const PROJECTS = [
  /* ── Showreel ───────────────────────────────────────────────────────────
     Now playing from Vimeo:  vimeo: "724457057"  (the number at the end of your Vimeo link).
     New reel later? Upload it to Vimeo and swap the number — that's all.
     (Or use a file instead: video: "assets/showreel/showreel.mp4" — a file wins over Vimeo.)
     chapters: t = start time in seconds, taken from the title cards in the reel itself.
     end = when the closing card starts. With a new reel, update these times too.
     duration is a fallback; the real length is read from Vimeo / the file. */
  { title: "Showreel", client: "Animation · motion graphics · edit", year: "2026", role: "Showreel",
    motif: "title", word: "SHOWREEL", kicker: "showreel 2026", play: true, colors: ["#0b0b0b", "#f3f3f3", "#ff5b2e"],
    reel: {
      vimeo: "724457057",
      video: "",
      duration: 183,
      chapters: [
        { t: 5.2, label: "animation" },
        { t: 66.7, label: "visual effects" },
        { t: 87.4, label: "art direction" },
        { t: 108.4, label: "motion graphics" },
        { t: 126.6, label: "3d visualization" },
        { t: 156.8, label: "video editing" },
      ],
      end: 175.1,
    },
    // EDIT: the text under the reel (same layout as the other project pages)
    brief: "A selection of my work across animation, VFX, art direction, motion graphics, 3D visualization and editing.",
    caseStudy: {
      tagline: "Three minutes of timing, craft and storytelling.",
      sections: [
        { h: "what's inside", p: "Highlights from client work and personal pieces: character animation, motion graphics, kinetic type, 3D visualization and edits." },
        { h: "my role", p: "Across these projects I animated, designed, directed and edited, often taking a piece from the first storyboard to the final export." },
        { h: "toolkit", p: "After Effects, Premiere Pro, Illustrator, Photoshop, 3D tools and generative AI in my workflow." },
        { h: "music", p: "Credit the track here: artist name and title." },
      ],
      gallery: [],
      link: { label: "watch on vimeo", href: "https://vimeo.com/724457057" },
    } },

  /* ── NW32 (master's project, Dutch Design Week) ─────────────────────────
     Replace each section's text with your own. Add images to the gallery as
     { src: "assets/nw32/photo.webp", alt: "…", span: "full" | "half" }.     */
  { title: "NW32", client: "Master's project", year: "", role: "Interaction design · motion",
    motif: "title", word: "NW32", kicker: "dutch design week", colors: ["#ff5b2e", "#111111", "#ffffff"],
    thumb: { badge: { text: "DDW", color: "#111111", ink: "#ffffff" } },
    brief: "NW32 is a master's project in interaction design that was exhibited at Dutch Design Week in Eindhoven.",
    did: "",
    caseStudy: {
      tagline: "From research question to a piece people could walk into.",
      sections: [
        { h: "the context", p: "What question or problem NW32 set out to explore, and for whom." },
        { h: "research", p: "What you looked at, who you talked to, and the insight that shaped the concept." },
        { h: "concept & prototypes", p: "Early sketches, the directions you dropped and why, and how the prototype evolved." },
        { h: "the experience", p: "How people interacted with NW32 at Dutch Design Week: what they saw, did and felt." },
        { h: "my part", p: "What you were responsible for in the team: interaction, motion, visuals, build." },
        { h: "reflection", p: "What visitors' reactions taught you, and what you would do next." },
      ],
      gallery: [],
      credits: [
        { role: "Interaction & motion design", name: "Zahid" },
      ],
    } },

  /* ── Personal project: animation × interaction ─────────────────────────
     Rename the title / word once it has a name.                            */
  { title: "Animation × interaction", client: "Personal project", year: "", role: "Animation · interaction design",
    motif: "title", word: "PERSONAL", kicker: "animation × interaction", colors: ["#14112b", "#ffcf86", "#ff7ab6"],
    brief: "A personal project exploring what happens when animation responds to the person watching it.",
    did: "",
    caseStudy: {
      tagline: "Animation that reacts to you.",
      sections: [
        { h: "the idea", p: "The question behind the project and why it matters to you as an animator." },
        { h: "how it works", p: "The animation states and what triggers each one: a simple state diagram works well here." },
        { h: "making it", p: "Tools, process and the animation craft: keyframes, timing, loops." },
        { h: "what i learned", p: "What surprised you, and where you'd take it next." },
      ],
      gallery: [],
    } },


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
