import React, { Suspense, lazy } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { ChurchDataProvider } from './context/ChurchDataContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Sermons from './pages/Sermons';
import Events from './pages/Events';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import ScrollToTop from './components/ScrollToTop';
import { CHURCH_LOGO_URL } from './lib/churchData';

const Admin = lazy(() => import('./pages/Admin'));

const RouteLoader = () => (
  <div className="min-h-[65vh] flex flex-col items-center justify-center bg-primary gap-4">
    <div className="w-12 h-12 rounded-xl overflow-hidden bg-white p-1 ring-1 ring-accent/40 animate-pulse">
      <img
        src={CHURCH_LOGO_URL}
        alt="Loading"
        className="w-full h-full object-contain"
      />
    </div>
    <p className="text-xs text-slate-300 tracking-wide">Loading...</p>
  </div>
);

function App() {
  return (
    <ChurchDataProvider>
      <Layout>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/sermons" element={<Sermons />} />
          <Route path="/events" element={<Events />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<RouteLoader />}>
                <Admin />
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <div className="max-w-xl mx-auto px-5 py-28 text-center">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white p-1 mx-auto mb-6 ring-1 ring-accent/40">
                  <img
                    src={CHURCH_LOGO_URL}
                    alt="Assemblies of God Ashalaja"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h1 className="font-display text-4xl font-semibold text-white mb-4">
                  Page Not Found
                </h1>
                <p className="text-slate-300 text-sm mb-8">
                  The page you are looking for does not exist or may have moved.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center justify-center px-6 py-2.5 min-h-[44px] rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold transition-colors"
                >
                  Return Home
                </Link>
              </div>
            }
          />
        </Routes>
      </Layout>
    </ChurchDataProvider>
  );
}

export default App;
