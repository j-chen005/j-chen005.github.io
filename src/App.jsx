import Hero from './components/Hero';
import Projects from './components/Projects';
import Footer from './components/Footer';

export default function App() {
  return (
    <div className="bg-bg text-white min-h-screen font-sans">
      <Hero />
      <Projects />
      <Footer />
    </div>
  );
}
