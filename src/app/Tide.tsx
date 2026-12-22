'use client';

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useRef, useState } from 'react';
import Silk from './Silk';

const BLOG_LABEL_THRESHOLD = 0.12;
const role = 'Frontend Engineer';
function Board({ label }: { label: string }) {
  return (
    <span className="board" aria-hidden>
      <AnimatePresence initial={false}>
        <motion.span
          key={label}
          initial={{ rotateX: -85, y: '55%', opacity: 0 }}
          animate={{ rotateX: 0, y: 0, opacity: 1 }}
          exit={{ rotateX: 85, y: '-55%', opacity: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 0.7, 0.25, 1] }}
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Tide() {
  const stage = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end start'] });
  const [label, setLabel] = useState(role);
  useMotionValueEvent(scrollYProgress, 'change', (progress) =>
    setLabel(progress > BLOG_LABEL_THRESHOLD ? 'Blog' : role),
  );
  const headingOffset = useTransform(scrollYProgress, [0, 0.85], ['0vh', '26vh']);
  return (
    <section className="sheets" ref={stage}>
      <Silk progress={scrollYProgress} reduced={!!reduced} />
      <motion.h1 style={{ y: headingOffset }}>
        <span className="hero-name">Reese</span>
        <span className="sr-only"> {role}</span>
        <Board label={reduced ? role : label} />
      </motion.h1>
      <a href="#writing">
        최근 글 보기 <span aria-hidden>↓</span>
      </a>
    </section>
  );
}
