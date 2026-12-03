const DRIPS = [[6, 5, 16, 0], [17, 3, 22, 6], [29, 7, 18, 2], [41, 4, 25, 9], [53, 6, 19, 4], [64, 3, 23, 11], [76, 8, 17, 1], [88, 4, 21, 7]];
// Paint flowing top → bottom. Pure CSS transforms, so it stays light.
export default function PaintBackground() {
  return (
    <div className="paint" aria-hidden="true">
      <b style={{ left: '8%', animationDuration: '30s' }} /><b style={{ left: '55%', animationDuration: '38s', animationDelay: '-14s' }} />
      {DRIPS.map(([l, w, d, dl], k) => <i key={k} style={{ left: `${l}%`, width: `${w}vw`, animationDuration: `${d}s`, animationDelay: `-${dl}s` }} />)}
    </div>
  );
}
