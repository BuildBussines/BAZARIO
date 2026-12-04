// Curvy paint that pours in from the right edge (vertical middle) and flows across the screen.
// Colour / concentration / speed come from CSS variables set in the Admin panel.
const A = 'M1600,300 C1400,260 1250,350 1050,310 C850,270 700,200 520,260 C340,320 200,330 120,430 C60,500 120,600 230,640 C380,690 560,600 760,650 C960,700 1150,620 1350,650 C1450,665 1530,640 1600,600 Z';
const B = 'M1600,320 C1420,380 1230,280 1040,330 C860,380 700,300 540,330 C380,360 260,300 160,380 C70,450 90,560 220,600 C360,640 580,700 780,620 C980,540 1140,680 1330,620 C1440,590 1520,620 1600,580 Z';
const C = 'M1600,290 C1380,300 1260,230 1060,290 C860,350 740,330 500,300 C330,280 230,380 140,470 C80,540 170,610 280,660 C420,720 540,560 760,610 C960,660 1180,690 1340,640 C1450,610 1540,650 1600,620 Z';
const LAYERS = [[A, B, C, 10], [B, C, A, 13], [C, A, B, 16]];
export default function PaintBackground() {
  return (
    <div className="paint" aria-hidden="true">
      {LAYERS.map(([p, q, r, dur], k) => (
        <div key={k} className={`layer l${k + 1}`}>
          <svg viewBox="0 0 1600 900" preserveAspectRatio="none">
            {[['shade', 'translate(0,26)'], ['base', undefined]].map(([cls, tr]) => (
              <path key={cls} className={cls} d={p} transform={tr}>
                <animate attributeName="d" dur={`${dur}s`} repeatCount="indefinite" values={`${p};${q};${r};${p}`} />
              </path>
            ))}
          </svg>
        </div>
      ))}
    </div>
  );
}
