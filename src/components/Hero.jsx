import { Github, Linkedin } from 'lucide-react';

const ROLES = [
  { title: 'Incoming Software Engineer Intern', company: 'Point72' },
  { title: 'Software Engineer Intern', company: 'Confido' },
  { title: 'Founding Engineer', company: 'SalesPatriot' },
  { title: 'Co-Founder', company: 'Boys with the Bus' },
];

const LINKS = [
  { href: 'https://github.com/j-chen005', label: 'GitHub', Icon: Github },
  { href: 'https://linkedin.com/in/justin-chen-bos/', label: 'LinkedIn', Icon: Linkedin },
];

// While the intro runs, the text is laid out in place but invisible: the intro
// flies letters to these exact positions, then this shows in the same frame.
export default function Hero({ ready = true, textRef }) {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div
        ref={textRef}
        style={{ opacity: ready ? 1 : 0 }}
        className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-28 flex justify-center"
      >
        <div>
          <h1 className="font-serif text-[clamp(2rem,5vw,3.5rem)] text-white leading-none tracking-tight mb-4">
            Justin Chen
          </h1>

          <p className="text-lg md:text-xl text-white/80 mb-10">
            CS student @ <span className="font-semibold">UPenn</span>
          </p>

          <p className="mb-3 text-base md:text-lg text-[#888]">Experience:</p>
          <ul className="space-y-2 mb-10">
            {ROLES.map((r) => (
              <li key={r.company} className="flex items-center gap-3 text-base md:text-lg text-[#b0b0b0]">
                <span className="text-accent shrink-0">▹</span>
                <span>
                  {r.title} @ <span className="font-bold">{r.company}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-5">
            <span className="text-sm text-[#777] tracking-wide">
              jqchen05[at]gmail[dot]com
            </span>
            {LINKS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ opacity: ready ? 1 : 0 }}
                className="text-[#555] hover:text-white transition-[color,opacity] duration-500"
                aria-label={label}
              >
                <Icon size={19} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
