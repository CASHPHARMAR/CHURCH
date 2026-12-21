import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Globe, BookOpen, Users, Star, ArrowRight } from 'lucide-react';
import { CHURCH_ASSETS } from '../lib/churchData';
import MediaImage from '../components/MediaImage';

const VALUES = [
  {
    icon: Heart,
    title: 'Prayer',
    desc: 'We believe in the power of persistent, faithful prayer to transform lives and communities.',
  },
  {
    icon: Globe,
    title: 'Evangelism',
    desc: 'Sharing the good news of Jesus Christ with compassion across Amasaman, Ashalaja, and beyond.',
  },
  {
    icon: BookOpen,
    title: 'Worship',
    desc: 'Expressing our devotion to God through sincere, Spirit-filled praise and grounded teaching.',
  },
  {
    icon: Users,
    title: 'Community',
    desc: 'Building supportive, multi-generational relationships within the body of Christ.',
  },
  {
    icon: Star,
    title: 'Excellence',
    desc: 'Serving with integrity, care, and dedication in everything we do for the glory of God.',
  },
];

const About = () => {
  return (
    <div className="bg-primary">
      {/* Page Header */}
      <section className="py-16 md:py-24 border-b border-white/10 bg-surface-deep">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
            Who We Are
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-white mb-5 max-w-3xl">
            About Upper Room
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Discover our heritage, our mission in Amasaman, Ashalaja, and the values that
            shape our worship and service.
          </p>
        </div>
      </section>

      {/* History Section */}
      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
                Our Story
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-6">
                Rooted in Prayer and the Pentecostal Heritage
              </h2>
              <div className="space-y-4 text-slate-300 text-base leading-relaxed max-w-prose">
                <p>
                  Assemblies Of God (Upper Room) traces its roots to the global Pentecostal
                  movement — a revival centered on living faith, the authority of Scripture,
                  and a personal encounter with God through the Holy Spirit.
                </p>
                <p>
                  The name &ldquo;Upper Room&rdquo; echoes Acts 2, where the disciples waited
                  together in earnest prayer and were filled with the Holy Spirit. That moment
                  continues to define who we are: a place where prayer meets power.
                </p>
                <p>
                  In 2013, we celebrated a milestone with the dedication of our sanctuary in
                  Amasaman, Ashalaja. Today our temple stands as a testimony to God&apos;s
                  faithfulness and a welcoming home for families across the community.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-white/10">
                <MediaImage
                  src={CHURCH_ASSETS.historyBible}
                  alt="Open Bible resting on a wooden pulpit in morning light"
                  className="w-full h-full object-cover"
                  fallbackTitle="Rooted in Scripture"
                />
              </div>
            </div>
          </div>

          {/* Pull Quote */}
          <figure className="my-20 py-10 border-y border-white/10 text-center max-w-3xl mx-auto">
            <blockquote className="font-display italic text-2xl md:text-3xl text-white leading-snug mb-4">
              &ldquo;All of them were filled with the Holy Spirit and began to speak in other
              tongues as the Spirit enabled them.&rdquo;
            </blockquote>
            <figcaption className="text-xs tracking-[0.14em] uppercase text-accent">
              Acts 2:4 · Our Founding Inspiration
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-surface border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="mb-12">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-2">
              What Guides Us
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-white">
              Our Core Values
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {VALUES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-primary p-6 rounded-xl border border-white/10 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-accent">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-sans text-base font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-7 py-3 min-h-[48px] rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold transition-colors"
            >
              See Service Times
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
