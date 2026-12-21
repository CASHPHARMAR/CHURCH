import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight } from 'lucide-react';

const Sermons = () => {
  return (
    <div className="bg-primary">
      <section className="py-16 md:py-24 border-b border-white/10 bg-surface-deep">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
            The Word
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-white mb-5">
            Sermons
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Messages and teachings from Assemblies Of God (Upper Room) in Ashalaja.
          </p>
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="max-w-2xl mx-auto px-5 md:px-8 text-center">
          <div className="w-14 h-14 rounded-xl bg-surface border border-white/10 flex items-center justify-center mx-auto mb-6 text-accent">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-white mb-4">
            No Sermons Posted Yet
          </h2>
          <p className="text-slate-300 text-base leading-relaxed mb-8">
            Our sermon archive is currently cleared. We invite you to worship with us in
            person this Sunday or visit the Gallery for photos and videos from our
            gatherings.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/services"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold transition-colors"
            >
              View Service Times
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/gallery"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg border border-white/25 text-white hover:border-accent hover:text-accent text-sm font-semibold transition-colors"
            >
              Visit Gallery
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Sermons;
