import React, { useEffect, useLayoutEffect } from "react";


import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import useLanguageStore from "./stores/useLanguageStore";
import useThemeStore from "./stores/useThemeStore";
import ParticleBackground from "./components/common/ParticleBackground";
import Navigation from "./components/sections/Navigation";
import SEO from './components/common/SEO';
import Hero from "./components/sections/Hero";
import Features from "./components/sections/Features";
import RiskAsAService from "./components/sections/RiskAsAService";
import Team from "./components/sections/Team";
import Blog from "./components/sections/Blog";
import EarlyBird from "./components/sections/EarlyBird";
import Contact from "./components/sections/Contact";
import IndustryReport from "./components/sections/IndustryReport";
import TechStack from "./components/sections/TechStack";
import Footer from "./components/sections/Footer";
import Dashboard from './components/sections/Dashboard';
import Documents from './components/sections/Documents';
import Values from './components/sections/Values';
import Pricing from './components/sections/Pricing';

import UserMaintenance from './pages/UserMaintenance';
import RiskPage from './pages/RiskPage';
import ThesisPage from './pages/ThesisPage';
import NotFound from './pages/NotFound';

import useAuthStore from './stores/useAuthStore';

import './App.css';
import './styles/theme.css';

// --- A Simple Private Route Component ---
const PrivateRoute = ({ element: Element }) => {

  const { isLoggedIn } = useAuthStore();
  const location = useLocation();

  return isLoggedIn ? (
    <Element />
  ) : (
    // Redirect to home if not logged in, preserving current path in state for potential later redirect
    <Navigate to="/" state={{ from: location }} replace />
  );
};

// System-role route: logged in *and* holding the `system` role.
const SystemRoute = ({ element: Element }) => {

  const { isLoggedIn, user } = useAuthStore();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return user?.role === 'system' ? <Element /> : <Navigate to="/dashboard" replace />;
};
// ----------------------------------------

// Reset scroll position on route changes. Hash navigations are left to the
// section-scroll handler in Navigation so /#team still lands on the section.
const ScrollToTop = () => {
    const { pathname, hash } = useLocation();

    useLayoutEffect(() => {
        if (hash) return;
        window.scrollTo(0, 0);
    }, [pathname, hash]);

    return null;
};

// Main Landing Page Component (combines all public sections)
const LandingPage = () => (
    <>
      <SEO titleKey="seo.home_title" descriptionKey="seo.home_description" />
      <Hero />
      <Features />
      <RiskAsAService />
      <IndustryReport />
      {/* <Pricing/> */}
      <Team />
      <Values />
      <Blog />
      {/* <EarlyBird /> */}
      <Contact />
      <TechStack />
    </>
);

const AppContent = () => {
    return (
        <div className="relative z-10 min-h-screen text-slate-900 transition-colors duration-300 dark:text-slate-50">

            <Navigation />

            <main id="main-content" tabIndex={-1} className="outline-none">
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/risk" element={<RiskPage />} />
                    <Route path="/thesis" element={<ThesisPage />} />
                    <Route
                        path="/dashboard"
                        element={<PrivateRoute element={Dashboard} />}
                    />
                    <Route
                        path="/documents"
                        element={<PrivateRoute element={Documents} />}
                    />
                    <Route
                        path="/admin/users"
                        element={<SystemRoute element={UserMaintenance} />}
                    />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>

            <Footer />
        </div>
    );
}

const App = () => {

    const initLanguage = useLanguageStore((state) => state.init);
    const initTheme = useThemeStore((state) => state.initTheme);
    const theme = useThemeStore((state) => state.theme);

    useEffect(() => {
        initLanguage();
        initTheme();
    }, [initLanguage, initTheme]);

    return (
        <HelmetProvider>
            <Router>
                <ScrollToTop />
                <ParticleBackground theme={theme}/>
                <AppContent />
            </Router>
        </HelmetProvider>
    );
};

export default App;
