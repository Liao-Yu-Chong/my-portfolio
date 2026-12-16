import { profile } from '@/lib/site-data';
import { NowListening } from '@/components/site/NowListening';

/** The build date, in the letter's own voice. A static export is built once
    per deploy, so this is the date the page was last published. */
const builtOn = new Intl.DateTimeFormat('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());

/**
 * The page footer, closing the letter the contact section began: a sign-off
 * on the proof, the date it was written, then the postscript. Outside <main>,
 * so it is the page's contentinfo landmark.
 */
export function Footer() {
  return (
    <footer className="close proof">
      <div className="container">
        <p className="close__sign" data-reveal="signature">
          {profile.name}{' '}
          <span>
            {profile.nameEn}
            <svg viewBox="0 0 240 25" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength="1" d="M3 16C61 7 158 4 222 6Q244 7 227 10C199 14 101 15 87 21Q141 17 178 18" />
            </svg>
          </span>
        </p>
        <p className="close__date label">寫於高雄，{builtOn}</p>

        <div className="close__notes">
          <NowListening />
          <p>以 Next.js、TypeScript、Tailwind CSS 製作。</p>
          <p>
            © {new Date().getFullYear()} {profile.name} {profile.nameEn}
          </p>
        </div>
      </div>
    </footer>
  );
}
