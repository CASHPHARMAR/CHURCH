import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { clsx } from 'clsx';
import ChurchLogo from './ChurchLogo';

const DESKTOP_NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Services', path: '/services' },
  { name: 'Events', path: '/events' },
  { name: 'Gallery', path: '/gallery' },
];

const MOBILE_NAV_LINKS = [
  ...DESKTOP_NAV_LINKS,
  { name: 'Sermons', path: '/sermons' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const [prevPath, setPrevPath] = useState(location.pathname);

  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname);
    setIsOpen(false);
  }

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={clsx(
        'fixed top-0 inset-x-0 z-50 transition-colors duration-200 border-b',
        scrolled || isOpen
          ? 'bg-primary/95 backdrop-blur-md border-white/10 shadow-sm'
          : 'bg-primary/75 backdrop-blur-sm border-white/5'
      )}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 group"
          aria-label="Upper Room Home"
        >
          <ChurchLogo className="w-9 h-9 md:w-10 md:h-10 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-display text-lg md:text-xl font-semibold tracking-wide text-white whitespace-nowrap">
            Upper <span className="text-accent">Room</span>
          </span>
        </Link>

        {/* Zone 2: Clean Typography Nav Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {DESKTOP_NAV_LINKS.map((link) => {
            const active = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={clsx(
                  'relative text-sm font-medium whitespace-nowrap shrink-0 py-1 transition-colors duration-150',
                  active ? 'text-accent' : 'text-slate-200 hover:text-white'
                )}
              >
                {link.name}
                <span
                  className={clsx(
                    'absolute left-0 right-0 -bottom-0.5 h-px bg-accent transition-transform duration-200 origin-left',
                    active ? 'scale-x-100' : 'scale-x-0'
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="hidden lg:flex items-center shrink-0">
          <Link
            to="/contact"
            className="inline-flex items-center justify-center px-5 py-2 min-h-[40px] rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150"
          >
            Contact Us
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Animated Mobile Menu Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-primary border-b border-white/10 px-6 py-5 shadow-lg"
          >
            <nav className="flex flex-col" aria-label="Mobile navigation">
              {MOBILE_NAV_LINKS.map((link) => {
                const active = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={clsx(
                      'py-3.5 text-base font-medium border-b border-white/5 transition-colors',
                      active ? 'text-accent' : 'text-slate-100 hover:text-accent'
                    )}
                  >
                    {link.name}
                  </Link>
                );
              })}
              <Link
                to="/contact"
                className="mt-4 inline-flex items-center justify-center py-3 rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold transition-colors"
              >
                Contact Us
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
