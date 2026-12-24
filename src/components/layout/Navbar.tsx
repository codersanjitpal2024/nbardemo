import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, User, Heart, ShoppingBag, Menu, X, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/collections', label: 'Collections' },
  { to: '/manufacturing', label: 'Manufacturing' },
  { to: '/about', label: 'About' },
  { to: '/wholesale', label: 'Wholesale' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar: React.FC<{ onOpenSearch: () => void }> = ({ onOpenSearch }) => {
  const location = useLocation();
  const { count, setIsOpen } = useCart();
  const { ids: wishlistIds } = useWishlist();
  const { user, isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const isHome = location.pathname === '/';

  return (
    <>
      <header
        className={cn(
          'fixed top-0 inset-x-0 z-50 transition-all duration-500',
          scrolled || !isHome
            ? 'bg-[#FAF6F0]/90 backdrop-blur-xl border-b border-[#2C2621]/10 py-3.5 shadow-[0_6px_30px_-20px_rgba(44,38,33,0.28)]'
            : 'bg-gradient-to-b from-[#FAF6F0]/80 via-[#FAF6F0]/35 to-transparent py-5'
        )}
      >
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 flex items-center justify-between gap-4">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-2 -ml-2 text-[#2C2621] hover:bg-[#2C2621]/5 rounded-full transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Wordmark */}
          <Link to="/" className="flex flex-col items-start lg:items-start leading-none group shrink-0">
            <span className="font-editorial text-xl md:text-2xl font-semibold tracking-[0.14em] text-[#2C2621]">
              NBAR <span className="font-light text-[#6C6258]">APPARELS</span>
            </span>
            <span className="text-[8.5px] tracking-[0.28em] uppercase text-[#B0915D] mt-0.5 hidden sm:block">
              Little Styles. Big Smiles.
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-7 shrink-0">
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    'relative text-[10.5px] xl:text-[11px] uppercase tracking-[0.11em] xl:tracking-[0.14em] whitespace-nowrap transition-colors py-1',
                    active ? 'text-[#2C2621] font-semibold' : 'text-[#5A5047] hover:text-[#2C2621]'
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-1 h-1 rounded-full bg-[#B0915D]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {isAdmin && (
              <Link
                to="/admin"
                title="Admin Dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2C2621] text-[#FAF6F0] text-[10px] uppercase tracking-[0.14em] hover:bg-[#3F362F] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin
              </Link>
            )}
            <button
              onClick={onOpenSearch}
              aria-label="Search products"
              className="p-2 rounded-full text-[#2C2621] hover:bg-[#2C2621]/6 transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>
            <Link
              to="/account"
              aria-label="Account"
              className="p-2 rounded-full text-[#2C2621] hover:bg-[#2C2621]/6 transition-colors relative"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {user && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#8AB09E]" />}
            </Link>
            <Link
              to="/account?tab=wishlist"
              aria-label="Wishlist"
              className="hidden sm:flex p-2 rounded-full text-[#2C2621] hover:bg-[#2C2621]/6 transition-colors relative"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F2C8B6] text-[#2C2621] text-[9px] font-semibold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <button
              onClick={() => setIsOpen(true)}
              aria-label="Open shopping bag"
              className="p-2 rounded-full text-[#2C2621] hover:bg-[#2C2621]/6 transition-colors relative cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#2C2621] text-[#FAF6F0] text-[9px] font-semibold flex items-center justify-center"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-[#2C2621]/35 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-[84%] max-w-xs bg-[#FAF6F0] p-7 flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <p className="font-editorial text-xl tracking-[0.14em] text-[#2C2621] font-semibold">
                      NBAR APPARELS
                    </p>
                    <p className="text-[9px] uppercase tracking-[0.26em] text-[#B0915D]">
                      Little Styles. Big Smiles.
                    </p>
                  </div>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-2 rounded-full hover:bg-[#2C2621]/6"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="flex flex-col gap-1">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={cn(
                        'py-3.5 border-b border-[#2C2621]/8 font-editorial text-2xl transition-colors',
                        location.pathname === link.to ? 'text-[#B0915D]' : 'text-[#2C2621]'
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="py-3.5 border-b border-[#2C2621]/8 font-editorial text-2xl text-[#2C2621] flex items-center gap-2"
                    >
                      <ShieldCheck className="w-5 h-5 text-[#B0915D]" /> Admin Dashboard
                    </Link>
                  )}
                </nav>
              </div>
              <div className="pt-6 text-xs text-[#6C6258] space-y-2">
                <Link to="/account" className="block hover:text-[#2C2621]">
                  My Account & Wishlist
                </Link>
                <p className="text-[11px] opacity-75">Ages 0–10 Years • INR (₹)</p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
