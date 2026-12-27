import { useLayoutEffect, useRef } from "react";
import { animate, AnimatePresence, motion } from "framer-motion";
import { ABOUT_PHOTOS, PROJECTS } from "../data.js";
import ComingSoon, { hasMedia } from "./ComingSoon.jsx";
import Media, { Placeholder } from "./Media.jsx";
import { ReelNow, ReelScreen, ReelTimeline, useReel } from "./Reel.jsx";

const EASE = [0.2, 0.8, 0.2, 1];

/* staggered "rise" for page content */
const pageVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
  exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
};
const rise = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
  exit: { opacity: 0, y: 20, transition: { duration: 0.25 } },
};

/* ───────── about ───────── */
function PhotoColumn({ side, photos, duration }) {
  const items = [...photos, ...photos];
  return (
    <div className={`photo-col ${side}`}>
      <motion.div className="photo-track"
        animate={{ y: side === "left" ? ["0%", "-50%"] : ["-50%", "0%"] }}
        transition={{ duration, ease: "linear", repeat: Infinity }}>
        {items.map((ph, i) => (
          <div className="photo" key={i}>
            {ph.src ? <img src={ph.src} alt={ph.label || ""} loading="lazy" /> : <Placeholder p={ph} />}
            {!ph.src && <span className="ph-label">{ph.label}</span>}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

const Row = ({ h, children }) => <div className="row"><h4>{h}</h4>{children}</div>;
const Tags = ({ list }) => <div className="tags">{list.map(t => <span key={t}>{t}</span>)}</div>;

export function About() {
  return (
    <motion.section className="overlay" aria-label="About me"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
      <div className="backdrop" />
      <PhotoColumn side="left" photos={ABOUT_PHOTOS} duration={46} />
      <PhotoColumn side="right" photos={[...ABOUT_PHOTOS].reverse()} duration={52} />
      <motion.div className="page" variants={pageVariants} initial="hidden" animate="show" exit="exit">
        <motion.h2 variants={rise}>about me</motion.h2>

        <motion.div className="card" variants={rise}>
          <h3>about me</h3>
          <Row h="who i am"><p>I'm a motion and interaction designer who turns complex ideas into clear, engaging visual stories, through animation, motion graphics, video editing and a lot of attention to timing.</p></Row>
          <Row h="what i care about"><p>Storytelling, timing and quality of craft. The frame-by-frame decisions nobody notices, but everybody feels.</p></Row>
        </motion.div>

        <motion.div className="card" variants={rise}>
          <h3>how i work</h3>
          <Row h="how i start"><p>With the story. Before the first keyframe I want to understand the idea, the audience and the one thing the piece has to land. My master's in interaction design taught me to research first and design for real people.</p></Row>
          <Row h="how i build"><p>I live in After Effects and the Adobe suite every day, with generative AI tools built into my workflow so I can explore more directions, faster, and spend the saved time on polish.</p></Row>
          <Row h="how i lead"><p>I lead creative teams from brief to delivery, keeping the vision sharp and the details tight, and I've delivered content for international brands.</p></Row>
        </motion.div>

        <motion.div className="card" variants={rise}>
          <h3>what i do</h3>
          <Row h="disciplines"><Tags list={["animation", "motion graphics", "video editing", "visual storytelling", "interaction design", "creative technology", "design research", "creative direction"]} /></Row>
          <Row h="toolkit"><Tags list={["After Effects", "Premiere Pro", "Illustrator", "Photoshop", "generative AI tools"]} /></Row>
          <Row h="education"><p>Master's in Interaction Design</p></Row>
        </motion.div>

        {/* EDIT: replace with your real roles */}
        <motion.div className="card" variants={rise}>
          <h3>experience</h3>
          <Row h="20XX — now"><p><b>Lead Motion Designer</b><br />Studio / company name</p></Row>
          <Row h="20XX — 20XX"><p><b>Motion Designer & Video Editor</b><br />Studio / company name</p></Row>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}

/* ───────── project ───────── */

/* The media box grows out of the tile that was clicked (measured FLIP). */
function ProjectMedia({ p, from, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!from || !el) {
      animate(el, { opacity: [0, 1], y: [40, 0] }, { duration: 0.9, ease: EASE, delay: 0.2 });
      return;
    }
    const r = el.getBoundingClientRect();
    animate(el,
      { x: [from.left - r.left, 0], y: [from.top - r.top, 0], scaleX: [from.width / r.width, 1], scaleY: [from.height / r.height, 1] },
      { duration: 0.85, ease: [0.65, 0, 0.15, 1] });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <motion.div ref={ref} className="p-media" exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.3 } }}>
      {children || <Media p={p} controls={!!p.video} />}
    </motion.div>
  );
}

function ReelBlock({ p, from }) {
  const reel = useReel(p.reel);
  return (
    <>
      <ProjectMedia p={p} from={from}><ReelScreen reel={reel} /></ProjectMedia>
      <ReelNow reel={reel} />
      <ReelTimeline reel={reel} />
    </>
  );
}

/* Full case study: intro, story sections, palette, gallery, credits. */
function CaseStudy({ p, scroller }) {
  const cs = p.caseStudy;
  const inView = { initial: { opacity: 0, y: 50 }, whileInView: { opacity: 1, y: 0 },
    viewport: { root: scroller, once: true, margin: "0px 0px -10% 0px" }, transition: { duration: 0.9, ease: EASE } };
  return (
    <>
      <motion.p className="cs-tagline" variants={rise}>{cs.tagline}</motion.p>
      <motion.p className="cs-lede" variants={rise}>{p.brief}</motion.p>

      <motion.div className="card" {...inView}>
        <h3>the case study</h3>
        {cs.sections.map(s => <Row key={s.h} h={s.h}><p>{s.p}</p></Row>)}
      </motion.div>

      {cs.palette && (
        <motion.div className="cs-palette" {...inView}>
          {cs.palette.map((c, i) => (
            <motion.div key={c.hex} className="swatch" style={{ background: c.hex }}
              initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }}
              viewport={{ root: scroller, once: true }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}>
              <span>{c.name}<br />{c.hex}</span>
            </motion.div>
          ))}
        </motion.div>
      )}

      {cs.gallery && cs.gallery.length > 0 && (
        <div className="cs-gallery">
          {cs.gallery.map(g => (
            <motion.figure key={g.src} className={`cs-shot ${g.span || "full"}`} {...inView}>
              <img src={g.src} alt={g.alt} loading="lazy" decoding="async" />
            </motion.figure>
          ))}
        </div>
      )}

      {cs.credits && (
        <motion.div className="card" {...inView}>
          <h3>credits</h3>
          {cs.credits.map(c => (
            <Row key={c.role} h={c.role}>
              <p>{c.href ? <a href={c.href} target="_blank" rel="noopener">{c.name} ↗</a> : c.name}</p>
            </Row>
          ))}
        </motion.div>
      )}

      {cs.link && (
        <motion.a className="cs-link" href={cs.link.href} target="_blank" rel="noopener" {...inView}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          {cs.link.label} <span>↗</span>
        </motion.a>
      )}
    </>
  );
}

export function Project({ open, onGo }) {
  const { idx, from } = open;
  const p = PROJECTS[idx], n = PROJECTS.length;
  const pad = v => String(v + 1).padStart(2, "0");
  const scroller = useRef(null);
  return (
    <motion.section id="project" className="overlay" aria-label={p.title} ref={scroller}
      exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.15 } }}>
      <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={idx} className="page" variants={pageVariants} initial="hidden" animate="show" exit="exit"
          onAnimationStart={() => scroller.current && scroller.current.scrollTo({ top: 0 })}>
          <motion.p className="eyebrow" variants={rise}>project {pad(idx)} / {pad(n - 1)}</motion.p>
          <motion.h2 variants={rise}>{p.title}</motion.h2>
          <motion.div className="p-meta" variants={rise}>
            {[p.client, p.year, p.role].filter(Boolean).map(m => <span key={m}>{m}</span>)}
          </motion.div>
          {!hasMedia(p) ? <ProjectMedia p={p} from={from}><ComingSoon /></ProjectMedia>
            : p.reel ? <ReelBlock p={p} from={from} /> : <ProjectMedia p={p} from={from} />}
          {p.caseStudy ? <CaseStudy p={p} scroller={scroller} /> : p.reel && !p.brief ? null : (
            <motion.div className="card" variants={rise}>
              <h3>the project</h3>
              <Row h="the brief"><p>{p.brief}</p></Row>
              <Row h="what i did"><p>{p.did}</p></Row>
            </motion.div>
          )}
          <motion.div className="p-nav" variants={rise}>
            <motion.button type="button" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => onGo((idx - 1 + n) % n)}>← previous</motion.button>
            <motion.button type="button" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => onGo((idx + 1) % n)}>next project →</motion.button>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </motion.section>
  );
}
