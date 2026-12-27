import './App.css';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import InsightsSection from './components/InsightsSection';
import Navbar from './components/Navbar';
import ProjectsSection from './components/ProjectsSection';
import ServicesSection from './components/ServicesSection';
import StoreSection from './components/StoreSection';
import TestimonialsSection from './components/TestimonialsSection';

export default function App() {
  return (
    <div id="top" className="site-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
        <TestimonialsSection />
        <StoreSection />
        <InsightsSection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
