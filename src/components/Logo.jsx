import { motion } from "framer-motion";

/* zahid logo mark: the "Z" is an ease-in-out curve between two keyframe diamonds.
   draw     → the curve draws itself in and the keyframes pop on (used in the loader)
   hover    → keyframes spin when a parent motion element is in its "hover" state  */
const CURVE = "M12 16 H50 C42 16 22 48 14 48 H52";
const ACCENT = "#ff5b2e";
const EASE = [0.65, 0, 0.35, 1];

function Keyframe({ cx, cy, delay, draw }) {
  return (
    <motion.rect
      x={cx - 5} y={cy - 5} width="10" height="10" rx="1.6" fill={ACCENT}
      style={{ originX: "50%", originY: "50%", transformBox: "fill-box" }}
      initial={draw ? { scale: 0, rotate: 45 } : { rotate: 45 }}
      animate={{ scale: 1, rotate: 45, transition: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1], delay } }}
      variants={{ hover: { rotate: 225, transition: { duration: 0.6, ease: EASE } } }}
    />
  );
}

export default function Logo({ size = 20, color = "currentColor", draw = false, delay = 0, title = "zahid" }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={title} style={{ display: "block", overflow: "visible" }}>
      <motion.path
        d={CURVE} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
        initial={draw ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      />
      <Keyframe cx={50} cy={16} draw={draw} delay={delay + 0.45} />
      <Keyframe cx={14} cy={48} draw={draw} delay={delay + 0.95} />
    </svg>
  );
}
