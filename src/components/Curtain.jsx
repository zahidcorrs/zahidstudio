import { motion } from "framer-motion";

const EASE_IO = [0.77, 0, 0.18, 1];

const textVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035, delayChildren: 0.25 } },
};
const charVariants = {
  hidden: { y: "115%", rotate: 10 },
  show: { y: "0%", rotate: 0, transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] } },
};

/* Black wipe with the title rolling in letter by letter.
   Rendered inside <AnimatePresence>: wipes up from the bottom, exits off the top. */
export default function Curtain({ text }) {
  return (
    <motion.div className="curtain" aria-hidden="true"
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.75, ease: EASE_IO }}>
      <motion.div className="ctext" variants={textVariants} initial="hidden" animate="show">
        {text.split(" ").map((word, wi) => (
          <span key={wi}>
            {wi > 0 && " "}
            <span className="w">
              {[...word].map((ch, ci) => <motion.span key={ci} className="ch" variants={charVariants}>{ch}</motion.span>)}
            </span>
          </span>
        ))}
      </motion.div>
    </motion.div>
  );
}
