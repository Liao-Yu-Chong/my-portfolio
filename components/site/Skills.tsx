import { skillGroups } from '@/lib/site-data';
import { SectionHeader } from '@/components/ui/SectionHeader';

/** The stack: three groups side by side, every item in view at once. */
export function Skills() {
  return (
    <section id="stack" className="section" aria-labelledby="stack-title">
      <div className="container">
        <SectionHeader id="stack-title" title="The stack" lead="分成三組：每天在用的、負責串接的、拿來組介面的。" />

        <div className="grid-12 stack">
          {skillGroups.map((g) => (
            <div key={g.head.join(' ')} className="stack__group">
              <h3>{g.head.join(' ')}</h3>
              <p className="label">{g.caption}</p>
              <ul className="stack__items set">
                {g.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
