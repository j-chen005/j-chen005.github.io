import { useCallback, useEffect, useRef, useState } from 'react';
import Hero from './components/Hero';
import HexGrid from './components/HexGrid';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Intro, { prefersReducedMotion } from './components/Intro';
import Videos from './pages/Videos';

// Hash routing (#/videos) so GitHub Pages never 404s on a refresh.
const pageFromHash = () => (window.location.hash.startsWith('#/videos') ? 'videos' : 'home');

export default function App() {
  const [page, setPage] = useState(pageFromHash);
  // The intro only plays when the site is first opened on the home page.
  const [showIntro] = useState(() => page === 'home' && !prefersReducedMotion());
  const [ready, setReady] = useState(!showIntro);
  const handleDone = useCallback(() => setReady(true), []);
  const textRef = useRef(null);

  useEffect(() => {
    const onHash = () => {
      setPage(pageFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="bg-bg text-white min-h-screen font-sans">
      {showIntro && <Intro onDone={handleDone} targetRef={textRef} />}
      <HexGrid />
      <Navbar page={page} visible={ready} />
      {page === 'home' ? <Hero ready={ready} textRef={textRef} /> : <Videos />}
      <Footer />
    </div>
  );
}
