import type { workflow } from '@/lib/site-data';

/** A measured result: before and after set as type, how it was done, then the
    conditions it was measured under. Shown in the workflow section and in the
    project it belongs to. */
export function CaseResult({ data }: { data: typeof workflow.example }) {
  return (
    <>
      <p className="workflow__result">
        {data.before}
        <span className="workflow__after">{data.after}</span>
      </p>
      <dl className="workflow__facts">
        {data.facts.map((f) => (
          <div key={f.term}>
            <dt className="label">{f.term}</dt>
            <dd>{f.text}</dd>
          </div>
        ))}
      </dl>
      <p className="workflow__note label">{data.note}</p>
    </>
  );
}
