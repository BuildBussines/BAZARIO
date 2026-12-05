import { useEffect, useRef } from 'react';
import { VERT, FRAG } from './paintShader';
// Realistic poured paint (WebGL2 shader). Colour, concentration and speed are read from the
// CSS variables the Admin panel sets (--paint-color, --paint-alpha, --paint-speed, data-paint).
export default function PaintBackground() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current;
    const gl = c.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) { c.style.display = 'none'; return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { c.style.display = 'none'; return; }
    gl.useProgram(prog);
    const U = (n) => gl.getUniformLocation(prog, n);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let p = { color: [0.24, 0.35, 0.25], alpha: 0.5, period: 24, on: true, style: 0 };
    const read = () => {
      const cs = getComputedStyle(document.documentElement); const hex = cs.getPropertyValue('--paint-color').trim();
      if (/^#[0-9a-f]{6}$/i.test(hex)) p.color = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      p.alpha = parseFloat(cs.getPropertyValue('--paint-alpha')) || 0; p.period = parseFloat(cs.getPropertyValue('--paint-speed')) || 24;
      p.on = document.documentElement.dataset.paint !== 'off'; p.style = parseInt(cs.getPropertyValue('--paint-style'), 10) || 0;
      let b = parseFloat(cs.getPropertyValue('--paint-blur')); if (Number.isNaN(b)) b = 15;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5); const ns = dpr - (dpr - 0.45) * Math.min(b, 60) / 60;
      c.style.filter = b > 60 ? `blur(${((b - 60) / 40 * 12).toFixed(1)}px)` : '';
      if (Math.abs(ns - scale) > 0.02) { scale = ns; resize(); }
    };
    let scale = 0.75;
    const resize = () => { c.width = Math.max(2, Math.floor(innerWidth * scale)); c.height = Math.max(2, Math.floor(innerHeight * scale)); gl.viewport(0, 0, c.width, c.height); };
    read(); resize(); window.addEventListener('resize', resize);
    let raf, last = 0, n = 0; const t0 = performance.now();
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return; last = now;
      if (n++ % 15 === 0) read();
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (!p.on) return;
      if (reduce && (n - 1) % 15 !== 0) return;
      gl.uniform2f(U('u_res'), c.width, c.height); gl.uniform1f(U('u_time'), (now - t0) / 1000);
      gl.uniform1f(U('u_alpha'), p.alpha); gl.uniform1f(U('u_period'), p.period); gl.uniform1f(U('u_style'), p.style); gl.uniform1f(U('u_still'), reduce ? 1 : 0);
      gl.uniform3f(U('u_color'), ...p.color); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="paint" aria-hidden="true" />;
}
