// src/App.jsx
import { Suspense, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AuthShell from './components/layout/AuthShell';
import MobileTabBar from './components/layout/MobileTabBar';
import ThemeToggle from './components/layout/ThemeToggle';
import MiniCartDrawer from './components/cart/MiniCartDrawer';
import IntroSplash from './components/layout/IntroSplash';
import routeConfig from './routes/routeConfig';
import { pageVariants } from './utils/motionVariants';
import ScrollToTop from './components/common/ScrollToTop';
import Toaster from './components/common/Toaster';
import WishlistSync from './components/common/WishlistSync';
import ImageMorphLayer from './components/common/ImageMorphLayer';
import CommandPalette from './components/common/CommandPalette';
import ErrorBoundary from './components/common/ErrorBoundary';
import RouteTitle from './components/common/RouteTitle';

// The intro film plays once per device (not every session) and never for visitors who prefer reduced motion.
const INTRO_KEY = 'lastyle.introSeen';
// Add ?intro to the URL to force it to play again (handy for demos).
const introSeen = () => {
  try {
    if (new URLSearchParams(window.location.search).has('intro')) {
      localStorage.removeItem(INTRO_KEY);
      return false;
    }
    return (
      localStorage.getItem(INTRO_KEY) === 'true' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return true;
  }
};

const authRoutes = routeConfig.filter((route) => route.layout === 'auth');
const mainRoutes = routeConfig.filter((route) => route.layout !== 'auth');
const AUTH_PATHS = authRoutes.map((route) => route.path);

function AnimatedRoutes() {
  const location = useLocation();
  // Login and Register share one page-level key, so switching between them doesn't fade the
  // whole page out and back in; AuthShell animates just the card.
  const isAuth = AUTH_PATHS.includes(location.pathname);
  const pageKey = isAuth ? 'auth' : location.pathname;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pageKey}
        variants={pageVariants}
        // the auth backdrop appears instantly (no blank fade-in gap after the old page leaves);
        // AuthShell fades the card in itself
        initial={isAuth ? false : 'initial'}
        animate="animate"
        exit="exit"
      >
        <main id="main-content" tabIndex={-1} className="outline-none">
        <ErrorBoundary resetKey={location.pathname}>
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" aria-live="polite" />}>
        <Routes location={location}>
          <Route element={<AuthShell />}>
            {authRoutes.map((route) => (
              <Route key={route.path} path={route.path} element={route.element} />
            ))}
          </Route>
          {mainRoutes.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
        </Routes>
        </Suspense>
        </ErrorBoundary>
        </main>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  const [showIntro, setShowIntro] = useState(() => !introSeen());

  const handleIntroFinish = () => {
    try {
      localStorage.setItem(INTRO_KEY, 'true');
    } catch {
      /* private mode: the intro simply plays again next visit */
    }
    setShowIntro(false);
  };

  if (showIntro) {
    return <IntroSplash onFinish={handleIntroFinish} />;
  }

  return (
    <div className="min-h-full bg-canvas pb-16 md:pb-0">
      <BrowserRouter>
        <ScrollToTop/>
        <RouteTitle />
        <WishlistSync />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-[#2A0F4A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <Navbar />
        <AnimatedRoutes />
        <Footer />
        <MobileTabBar />
        <ThemeToggle />
        <MiniCartDrawer />
        <Toaster />
        <ImageMorphLayer />
        <CommandPalette />
      </BrowserRouter>
    </div>
  );
}

export default App;