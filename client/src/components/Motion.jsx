import { useEffect } from 'react';
// Lightweight motion helper: reveals .rv elements as they scroll into view and adds gentle parallax.
// No layout changes: only opacity/transform are touched.
export default function Motion() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    let q = 0;
    const scan = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => document.querySelectorAll('.rv:not(.in):not([data-o])').forEach((n) => { n.dataset.o = '1'; io.observe(n); })); };
    scan(); const mo = new MutationObserver(scan); mo.observe(document.body, { childList: true, subtree: true });
    let raf = 0, ticking = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      raf = requestAnimationFrame(() => {
        const y = window.scrollY, hero = document.querySelector('.hero'), paint = document.querySelector('canvas.paint');
        if (hero) hero.style.setProperty('--sy', Math.min(y, 800));
        if (paint) paint.style.transform = `translate3d(0, ${(-y * 0.04).toFixed(1)}px, 0)`;
        ticking = false;
      });
    };
    if (!reduce) window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); mo.disconnect(); cancelAnimationFrame(q); cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, []);
  return null;
}
