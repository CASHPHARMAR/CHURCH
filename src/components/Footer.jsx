import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, Lock } from 'lucide-react';
import { FaTiktok } from 'react-icons/fa';
import { CHURCH_INFO } from '../lib/churchData';
import ChurchLogo from './ChurchLogo';

const Footer = () => {
  return (
    <footer className="bg-surface-deep border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 md:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3 mb-4">
              <ChurchLogo className="h-9 w-auto" />
              <div>
                <p className="font-display text-xl font-semibold text-white leading-tight">
                  Upper <span className="text-accent">Room</span>
                </p>
                <p className="text-xs text-slate-400">Assemblies Of God · Ashalaja</p>
              </div>
            </Link>
            <p className="text-slate-300 text-sm leading-relaxed max-w-sm mb-6">
              Empowered by Spirit. United in Purpose. A vibrant, Spirit-filled Christian
              community dedicated to prayer, worship, Scripture, and serving Amasaman and beyond.
            </p>
            <div className="flex items-center gap-3">
              <a
                href={CHURCH_INFO.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Upper Room on Facebook"
                className="w-10 h-10 rounded-lg border border-white/15 flex items-center justify-center text-slate-200 hover:border-accent hover:text-accent transition-colors"
              >
                <Facebook size={18} />
              </a>
              <a
                href={CHURCH_INFO.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Upper Room on Instagram"
                className="w-10 h-10 rounded-lg border border-white/15 flex items-center justify-center text-slate-200 hover:border-accent hover:text-accent transition-colors"
              >
                <Instagram size={18} />
              </a>
              <a
                href={CHURCH_INFO.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Upper Room on TikTok"
                className="w-10 h-10 rounded-lg border border-white/15 flex items-center justify-center text-slate-200 hover:border-accent hover:text-accent transition-colors"
              >
                <FaTiktok size={17} />
              </a>
            </div>
          </div>

          {/* Explore Links */}
          <div className="md:col-span-3">
            <h4 className="text-sm font-semibold text-white mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'About Us', to: '/about' },
                { label: 'Services & Ministries', to: '/services' },
                { label: 'Sermons', to: '/sermons' },
                { label: 'Events', to: '/events' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-slate-300 hover:text-accent transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h4 className="text-sm font-semibold text-white mb-4">Visit & Contact</h4>
            <ul className="space-y-3.5 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-accent mt-1 shrink-0" />
                <a
                  href={CHURCH_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors"
                >
                  {CHURCH_INFO.addressLine1}
                  <br />
                  {CHURCH_INFO.addressLine2}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-accent shrink-0" />
                <a
                  href={`mailto:${CHURCH_INFO.email}`}
                  className="hover:text-accent transition-colors break-all"
                >
                  {CHURCH_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="tabular-nums">
            &copy; {new Date().getFullYear()} {CHURCH_INFO.name}. All rights reserved.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-accent transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
