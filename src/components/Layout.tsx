import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children?: React.ReactNode;
}

/**
 * Au changement de page : haut de page, ou ancre (#fonctionnement, #faq…).
 * Les pages sont chargées à la demande, on réessaie donc quelques images.
 */
function useScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    let tries = 0;
    let frame = 0;
    const tryScroll = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView();
      } else if (tries++ < 60) {
        frame = window.requestAnimationFrame(tryScroll);
      }
    };
    tryScroll();
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  useScrollToHash();

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-black text-white">
      <Header />
      <main className="flex-1">
        {children || <Outlet />}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
