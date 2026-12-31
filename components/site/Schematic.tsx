import type { Project } from '@/lib/site-data';

type Kind = NonNullable<Project['schematic']>;

/**
 * A line drawing standing in for a system that can't be shown: the kind of
 * screen it is (forms and tables, a chat, a sign-off flow, a product site), never its real
 * layout. Ink hairlines on paper, text as grey bars, and one orange mark on
 * the thing the system is about. Wherever it appears it is labelled as a
 * schematic, and it is hidden from assistive technology: the project's text
 * already says what it is.
 *
 * Classes (globals.css, .schematic): s-paper and s-soft fill, s-rule is a
 * secondary hairline, s-text a line of placeholder text (s-strong for a
 * header), s-ink and s-accent solid marks, s-head an arrowhead.
 */
export function Schematic({ kind }: { kind: Kind }) {
  return (
    <svg className="schematic" viewBox="0 0 320 220" aria-hidden="true" focusable="false">
      <rect className="s-paper" x="8" y="8" width="304" height="204" rx="3" />
      <line x1="8" y1="28" x2="312" y2="28" />
      <circle cx="20" cy="18" r="2.5" />
      <circle cx="30" cy="18" r="2.5" />
      <circle cx="40" cy="18" r="2.5" />
      {kind === 'erp' ? <Erp /> : kind === 'chat' ? <Chat /> : kind === 'shop' ? <Shop /> : <Flow />}
    </svg>
  );
}

const COLS = [90, 130, 206, 260];
const COL_W = [22, 44, 30, 24];

/** Forms and tables: a menu, a toolbar whose one primary action is the
    orange mark, a data grid and its pages. */
function Erp() {
  return (
    <g>
      <rect className="s-soft" x="8.5" y="28.5" width="63" height="183" />
      <line x1="72" y1="28" x2="72" y2="212" />
      {[44, 58, 72, 86, 100, 114].map((y, i) => (
        <line key={y} className="s-text" x1="20" y1={y} x2={20 + [36, 30, 40, 26, 34, 22][i]} y2={y} />
      ))}
      <rect className="s-ink" x="9" y="52" width="3" height="12" />
      <rect x="84" y="38" width="100" height="16" rx="2" />
      <line className="s-text" x1="92" y1="46" x2="132" y2="46" />
      <rect className="s-accent" x="258" y="38" width="44" height="16" rx="2" />
      <rect className="s-soft" x="84" y="64" width="218" height="18" />
      {[82, 100, 118, 136, 154, 172, 190].map((y) => (
        <line key={y} className="s-rule" x1="84" y1={y} x2="302" y2={y} />
      ))}
      {[124, 200, 254].map((x) => (
        <line key={x} className="s-rule" x1={x} y1="64" x2={x} y2="190" />
      ))}
      {[73, 91, 109, 127, 145, 163, 181].map((y, r) =>
        COLS.map((x, c) => (
          <line
            key={`${r}-${c}`}
            className={r === 0 ? 's-text s-strong' : 's-text s-cell'}
            pathLength={1}
            style={{ animationDelay: `${180 + r * 75}ms` }}
            x1={x}
            y1={y}
            x2={x + COL_W[c] - ((r * 7 + c * 5) % 12)}
            y2={y}
          />
        )),
      )}
      {[262, 276, 290].map((x, i) => (
        <rect key={x} className={i === 0 ? 's-ink' : undefined} x={x} y="198" width="9" height="9" rx="1" />
      ))}
    </g>
  );
}

/** A chat: a reply still streaming in (the orange caret), a question, and
    the composer. */
function Chat() {
  return (
    <g>
      <circle cx="30" cy="50" r="9" />
      <rect x="46" y="40" width="150" height="30" rx="3" />
      <line className="s-text" x1="56" y1="51" x2="180" y2="51" />
      <line className="s-text" x1="56" y1="60" x2="142" y2="60" />
      <rect className="s-soft" x="166" y="82" width="130" height="24" rx="3" />
      <line className="s-text" x1="178" y1="94" x2="282" y2="94" />
      <circle cx="30" cy="128" r="9" />
      <rect x="46" y="118" width="196" height="46" rx="3" />
      <line className="s-text s-reply" pathLength={1} x1="56" y1="130" x2="228" y2="130" />
      <line className="s-text s-reply" pathLength={1} x1="56" y1="140" x2="214" y2="140" />
      <line className="s-text s-reply" pathLength={1} x1="56" y1="150" x2="126" y2="150" />
      <rect className="s-accent s-caret" x="132" y="144" width="2.5" height="12" />
      <rect x="24" y="180" width="272" height="22" rx="2" />
      <line className="s-text" x1="34" y1="191" x2="120" y2="191" />
      <circle className="s-ink" cx="283" cy="191" r="7" />
    </g>
  );
}

/** A product site: a menu whose inquiry button is the orange mark, a banner
    and a row of bottles, each with its name and size. */
function Shop() {
  return (
    <g>
      <line className="s-text s-strong" x1="24" y1="43" x2="58" y2="43" />
      {[150, 178, 206].map((x) => (
        <line key={x} className="s-text" x1={x} y1="43" x2={x + 16} y2="43" />
      ))}
      <rect className="s-accent" x="250" y="36" width="46" height="14" rx="2" />
      <line className="s-rule" x1="8" y1="58" x2="312" y2="58" />
      <rect className="s-soft" x="8.5" y="58.5" width="303" height="48" />
      <line className="s-text s-strong" x1="24" y1="76" x2="126" y2="76" />
      <line className="s-text" x1="24" y1="89" x2="98" y2="89" />
      {[24, 95, 166, 237].map((x, i) => (
        <g key={x}>
          <rect x={x} y="118" width="59" height="60" rx="2" />
          <path d={`M${x + 26} 126h7v6l5 6v32h-17v-32l5-6z`} />
          <path className="s-rule" d={`M${x + 21} 146h17M${x + 21} 158h17`} />
          <line className="s-text s-strong s-cell" pathLength={1} style={{ animationDelay: `${180 + i * 90}ms` }} x1={x + 2} y1="189" x2={x + 40} y2="189" />
          <line className="s-text s-cell" pathLength={1} style={{ animationDelay: `${240 + i * 90}ms` }} x1={x + 2} y1="200" x2={x + 26} y2="200" />
        </g>
      ))}
    </g>
  );
}

/** A sign-off flow: apply, approve, finance, done (the orange mark), with a
    way back to the applicant. */
function Flow() {
  return (
    <g>
      <circle cx="34" cy="104" r="7" />
      <path d="M41 104h17" />
      <path className="s-head" d="M54 100l5 4-5 4" />
      <rect className="s-step" x="60" y="88" width="56" height="32" rx="2" />
      <text x="88" y="108">申請</text>
      <path d="M116 104h20" />
      <path className="s-head" d="M132 100l5 4-5 4" />
      <path className="s-step" d="M166 80l28 24-28 24-28-24z" />
      <text x="166" y="108">簽核</text>
      <path d="M194 104h20" />
      <path className="s-head" d="M210 100l5 4-5 4" />
      <rect className="s-step" x="216" y="88" width="52" height="32" rx="2" />
      <text x="242" y="108">財務</text>
      <path d="M268 104h14" />
      <path className="s-head" d="M278 100l5 4-5 4" />
      <circle cx="292" cy="104" r="8" />
      <circle className="s-accent s-approved" cx="292" cy="104" r="4.5" />
      <path className="s-rule" d="M166 128v26" />
      <path className="s-head" d="M162 150l4 5 4-5" />
      <rect className="s-soft" x="140" y="156" width="52" height="28" rx="2" />
      <text x="166" y="174">退回</text>
      <path className="s-rule" d="M140 170H88v-48" />
      <path className="s-head" d="M84 126l4-5 4 5" />
    </g>
  );
}
