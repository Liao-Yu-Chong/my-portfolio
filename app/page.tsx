import { Nav } from '@/components/site/Nav';
import { Hero } from '@/components/site/Hero';
import { Intro } from '@/components/site/Intro';
import { Projects } from '@/components/site/Projects';
import { Workflow } from '@/components/site/Workflow';
import { Skills } from '@/components/site/Skills';
import { Contact } from '@/components/site/Contact';
import { Footer } from '@/components/site/Footer';
import { RevealObserver } from '@/components/ui/Reveal';

/**
 * Hallmark draw f9a281, Feature Stack: the hero, then the work
 * straight away, the road so far (career), how it gets made (the AI
 * workflow), what I use (the stack), and the letter (contact) with its close.
 */
export default function Page() {
  return (
    <>
      <Nav />
      {/* tabIndex -1 so the skip link actually moves focus here (some screen
          magnifiers don't follow a fragment jump to a non-focusable target). */}
      <main id="main" tabIndex={-1}>
        <Hero />
        <Projects />
        <Intro />
        <Workflow />
        <Skills />
        <Contact />
      </main>
      {/* Outside <main> so it is exposed as the page's contentinfo landmark. */}
      <Footer />
      <RevealObserver />
    </>
  );
}
