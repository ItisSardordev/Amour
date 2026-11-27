import { useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";

export function EnvelopeOpen({ invitation, theme, onOpen }) {
  const [opening, setOpening] = useState(false);

  function open() {
    if (opening) return;
    setOpening(true);
    window.setTimeout(onOpen, 1250);
  }

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-xl flex-col items-center justify-center px-5 py-12 sm:px-6 sm:py-14">
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-[10px] uppercase tracking-widest-sm"
        style={{ color: `${theme.text}66` }}
      >
        {invitation.subtitle || "письмо для тебя"}
      </motion.p>

      <button
        type="button"
        onClick={open}
        aria-label="Открыть письмо"
        className="group relative mt-9 w-full max-w-[22rem] cursor-pointer"
        style={{ perspective: 900 }}
      >
        <div className="relative aspect-[4/3] w-full">
          <div
            className="absolute inset-0 rounded-[22px]"
            style={{
              backgroundColor: theme.surface,
              border: `1px solid ${theme.accent}22`,
              boxShadow: `0 40px 80px -50px ${theme.accent}`,
            }}
          />

          <motion.div
            className="absolute inset-x-5 bottom-5 top-9 rounded-xl px-5 py-5"
            style={{ backgroundColor: theme.background, border: `1px solid ${theme.accent}18` }}
            animate={opening ? { y: -54, opacity: 1 } : { y: 0, opacity: 0.85 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[9px] uppercase tracking-widest-sm" style={{ color: `${theme.text}55` }}>
              {invitation.sender_name || "от меня"}
            </p>
            <p className="mt-2 font-display text-xl leading-snug" style={{ color: theme.accent }}>
              {invitation.title}
            </p>
          </motion.div>

          <motion.div
            className="absolute inset-x-0 top-0 h-[58%]"
            style={{
              background: `linear-gradient(160deg, ${theme.accent}, ${theme.accent}dd)`,
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              transformOrigin: "top center",
            }}
            animate={opening ? { rotateX: -168, opacity: 0.15 } : { rotateX: 0, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />

          <motion.div
            className="absolute left-1/2 top-[46%] flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full"
            style={{ backgroundColor: theme.background, border: `1px solid ${theme.accent}40` }}
            animate={opening ? { scale: 0.6, opacity: 0 } : { scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Heart className="h-5 w-5" style={{ color: theme.accent }} />
          </motion.div>
        </div>
      </button>

      <motion.div
        className="mt-10 text-center"
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-[11px] uppercase tracking-widest-sm" style={{ color: `${theme.text}55` }}>
          нажми, чтобы открыть
        </p>
        <span
          className="mt-4 inline-block h-8 w-px animate-pulse"
          style={{ backgroundColor: `${theme.accent}40` }}
        />
      </motion.div>
    </div>
  );
}