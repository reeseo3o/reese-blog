'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

type Section = { id: string; title: string; level: number };

export function ReadingBody({ sections, children }: { sections: Section[]; children: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const showContents = sections.length >= 3;
  const firstLevel = Math.min(...sections.map((section) => section.level));

  useEffect(() => {
    const content = body.current!;
    const headings = Array.from(
      content.querySelectorAll<HTMLElement>(
        ':scope > .notion-content > :is(h2,h3,h4), :scope > .notion-content > details > summary > :is(h2,h3,h4)',
      ),
    );
    let frame = 0;
    function update() {
      frame = 0;
      const bottom = content.getBoundingClientRect().bottom;
      const distance = window.scrollY + bottom - window.innerHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 1;
      document.body.style.setProperty('--reading-progress', String(progress));
      const current = headings.filter((h) => h.getBoundingClientRect().top <= 120).at(-1);
      setActive((progress === 1 ? headings.at(-1) : current)?.id ?? '');
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(content);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      document.body.style.removeProperty('--reading-progress');
    };
  }, []);
  useEffect(() => {
    const menu = list.current;
    const item = menu?.querySelector('[aria-current]');
    if (!menu || !item || !menu.clientHeight) return;
    const bounds = menu.getBoundingClientRect();
    const rect = item.getBoundingClientRect();
    if (rect.top < bounds.top) menu.scrollTop += rect.top - bounds.top;
    if (rect.bottom > bounds.bottom) menu.scrollTop += rect.bottom - bounds.bottom;
  }, [active]);
  return (
    <div className="reading-body" ref={body}>
      {showContents && (
        <nav className="reading-toc" aria-label="목차">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="post-sections"
            onClick={() => setOpen(!open)}
          >
            목차 <span aria-hidden>{open ? '−' : '+'}</span>
          </button>
          <ol ref={list} id="post-sections">
            {sections.map(({ id, title, level }) => (
              <li key={id} style={{ paddingInlineStart: (level - firstLevel) * 12 }}>
                <a
                  href={'#' + id}
                  aria-current={active === id ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      {children}
    </div>
  );
}

export function CopyLink() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timeout);
  }, [message]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      setMessage('복사 완료');
    } catch {
      setMessage('주소창에서 복사해 주세요');
    }
  }
  return (
    <button type="button" onClick={copy} aria-live="polite">
      {message || '링크 복사'}
    </button>
  );
}
