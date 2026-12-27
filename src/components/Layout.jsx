import React from 'react';
import Navbar from './Navbar';
import AnnouncementBanner from './AnnouncementBanner';
import Footer from './Footer';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-primary text-slate-50 overflow-x-clip">
      <Navbar />
      <main className="flex-grow pt-16 md:pt-[72px]">
        <AnnouncementBanner />
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
