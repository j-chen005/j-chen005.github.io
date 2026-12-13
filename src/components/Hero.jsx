import { motion } from 'framer-motion';
import { ChevronDown, Mail, Github, Linkedin } from 'lucide-react';
import HexGrid from './HexGrid';

const ROLES = [
  { title: 'Incoming Software Engineer Intern', company: 'Point72' },
  { title: 'Software Engineer Intern', company: 'Confido' },
  { title: 'Founding Engineer', company: 'SalesPatriot' },
  { title: 'Co-Founder', company: 'Boys with the Bus' },
];

const LINKS = [
  { href: 'mailto:justic@seas.upenn.edu', label: 'Email', Icon: Mail },
  { href: 'https://github.com/j-chen005', label: 'GitHub', Icon: Github },
  { href: 'https://linkedin.com/in/justin-chen-bos/', label: 'LinkedIn', Icon: Linkedin },
];

export default function Hero() {
  const scrollToProjects = () =>
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <HexGrid />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-28">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-[clamp(2rem,5vw,3.5rem)] text-white leading-none tracking-tight mb-4"
        >
          Justin Chen
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="text-lg md:text-xl text-white/80 mb-10"
        >
          CS student @ <span className="font-semibold">UPenn</span>
        </motion.p>

        <ul className="space-y-2 mb-10">
          {ROLES.map((r, i) => (
            <motion.li
              key={r.company}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 + i * 0.07 }}
              className="flex items-center gap-3 text-base md:text-lg text-[#b0b0b0]"
            >
              <span className="text-accent shrink-0">▹</span>
              <span>
                {r.title} @ <span className="font-bold">{r.company}</span>
              </span>
            </motion.li>
          ))}
        </ul>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 + ROLES.length * 0.07 }}
          className="flex flex-wrap items-center gap-4"
        >
          <button
            onClick={scrollToProjects}
            className="px-8 py-3 border border-accent text-accent text-xs tracking-[0.2em] uppercase hover:bg-accent hover:text-bg transition-all duration-300 font-medium"
          >
            View Projects
          </button>
          <div className="flex items-center gap-5 ml-2">
            {LINKS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                className="text-[#555] hover:text-white transition-colors duration-300"
                aria-label={label}
              >
                <Icon size={19} />
              </a>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        onClick={scrollToProjects}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/25 hover:text-white/60 transition-colors z-10 animate-bounce"
        aria-label="Scroll down"
      >
        <ChevronDown size={26} />
      </motion.button>
    </section>
  );
}
