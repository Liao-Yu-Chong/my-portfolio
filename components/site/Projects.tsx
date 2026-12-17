import { projects } from '@/lib/site-data';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reel } from '@/components/site/Reel';

/**
 * The work, as a reel of sheets: every project gets the same sheet (what it
 * is, one line on what it does) and opens into the whole story. F1 Grid
 * shows its real captures; the internal systems, which can't be shown, carry
 * a labelled line drawing of the kind of screen they are.
 */
export function Projects() {
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="container">
        <SectionHeader id="work-title" title="Selected work" lead="一場高雄港起跑挑戰、一本 F1 互動圖鑑，還有三套企業系統。" />
      </div>
      <Reel projects={projects} />
    </section>
  );
}
