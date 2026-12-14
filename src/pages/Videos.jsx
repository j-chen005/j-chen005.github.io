import { videoSections } from '../data/videos';

const PROFILE = 'https://www.instagram.com/boys.with.the.bus/';

// 42710512 -> "42.7M"
const formatViews = (n) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

// https://www.instagram.com/reel/ABC/ (or /p/ABC/) -> https://www.instagram.com/reel/ABC/embed
function instagramEmbed(url) {
  const m = url.match(/instagram\.com\/(reel|reels|p)\/([\w-]+)/);
  if (!m) return null;
  const kind = m[1] === 'p' ? 'p' : 'reel';
  return `https://www.instagram.com/${kind}/${m[2]}/embed`;
}

// youtube.com/watch?v=ID, youtu.be/ID, /shorts/ID or /embed/ID -> privacy-enhanced embed
function youtubeEmbed(url) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

function VideoFrame({ url, youtube }) {
  if (youtube) {
    const src = url && youtubeEmbed(url);
    if (!src) {
      return (
        <div className="aspect-video w-full rounded-lg border border-dashed border-white/10 flex items-center justify-center text-sm text-[#555]">
          coming soon
        </div>
      );
    }
    return (
      <div className="relative w-full aspect-video overflow-hidden rounded-lg border border-white/[0.08] bg-black hover:border-accent/40 transition-colors duration-300">
        <iframe
          src={src}
          title="YouTube video"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      </div>
    );
  }

  const src = url && instagramEmbed(url);
  if (!src) {
    return (
      <div className="aspect-[9/16] w-full rounded-lg border border-dashed border-white/10 flex items-center justify-center text-sm text-[#555]">
        coming soon
      </div>
    );
  }
  // Instagram's embed is a white card: a 54px header, a 4:5 media box with the
  // 9:16 reel centered in it, then likes/comments. Oversizing the iframe and
  // clipping it to 9:16 leaves just the video.
  return (
    <div className="relative w-full aspect-[9/16] overflow-hidden rounded-lg border border-white/[0.08] bg-black hover:border-accent/40 transition-colors duration-300">
      <iframe
        src={src}
        title="Instagram reel"
        loading="lazy"
        allowFullScreen
        scrolling="no"
        className="absolute border-0"
        style={{ width: '142.22%', left: '-21.11%', top: -54, height: 'calc(100% + 300px)' }}
      />
    </div>
  );
}

function VideoCard({ url, subtitle, views, youtube }) {
  return (
    <div>
      <VideoFrame url={url} youtube={youtube} />
      {subtitle && <p className="mt-4 text-base font-semibold text-white/90">{subtitle}</p>}
      {views != null && (
        <p className="mt-1 flex items-center gap-2 text-sm text-[#b0b0b0]">
          <span className="text-accent">▹</span>
          {formatViews(views)} views
        </p>
      )}
    </div>
  );
}

export default function Videos() {
  return (
    <section className="relative z-10 min-h-screen max-w-6xl mx-auto px-6 sm:px-10 pt-28 pb-20">
      <h1 className="font-serif text-[clamp(2rem,5vw,3.5rem)] text-white leading-none tracking-tight mb-4">
        Videos
      </h1>
      <p className="text-sm md:text-base text-white/80 mb-14">
        Some of my favorite content I created while building and traveling as part of {' '}
        <a
          href={PROFILE}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline decoration-white/70 underline-offset-4 hover:decoration-white transition-colors"
        >
          @boys.with.the.bus
        </a>
        !
      </p>

      {videoSections.map((section) => (
        <div key={section.title} className="mb-16">
          <h2 className="text-lg md:text-xl font-semibold text-white mb-1">{section.title}</h2>
          {section.blurb && <p className="text-sm text-[#666]">{section.blurb}</p>}
          <div
            className={`mt-6 grid gap-6 ${
              section.youtube ? 'md:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {section.videos.map((v, i) => (
              <VideoCard key={v.url || i} {...v} youtube={section.youtube} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
