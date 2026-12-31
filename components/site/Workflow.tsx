import { workflow } from '@/lib/site-data';
import { CaseResult } from '@/components/site/CaseResult';
import { SectionHeader } from '@/components/ui/SectionHeader';

/**
 * How the work gets done with AI: the four steps in order on the left, one
 * real case on a sheet at the right, with its result set as type and the
 * conditions it was measured under right below.
 */
export function Workflow() {
  const { example } = workflow;
  return (
    <section id="workflow" className="section" aria-labelledby="workflow-title">
      <div className="container">
        <SectionHeader id="workflow-title" title={workflow.title} lead={workflow.lead} />

        <div className="grid-12 workflow">
          <ol className="workflow__steps set">
            {workflow.steps.map((s) => (
              <li key={s.name}>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>

          <article className="workflow__case crop" aria-labelledby="workflow-case-title">
            <h3 id="workflow-case-title" className="label">
              {example.name}
            </h3>
            <CaseResult data={example} />
          </article>
        </div>
      </div>
    </section>
  );
}
