'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [cartCount, setCartCount] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateCount = () => {
      const items = JSON.parse(localStorage.getItem('pod_cart') || '[]');

      const totalQty = items.reduce(
        (acc: number, item: any) => acc + (item.quantity || 1),
        0
      );

      setCartCount(totalQty);
    };

    updateCount();

    window.addEventListener('storage', updateCount);
    window.addEventListener('cartUpdated', updateCount);

    return () => {
      window.removeEventListener('storage', updateCount);
      window.removeEventListener('cartUpdated', updateCount);
    };
  }, [pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();

    localStorage.removeItem('pod_cart');

    setProfileOpen(false);

    router.push('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Brand */}
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-black hover:opacity-80 transition"
          >
            POD<span className="text-gray-500 font-normal">Studio</span>
          </Link>

          {/* Right Side */}
          <div className="flex items-center gap-5">

            {/* Catalog */}
            <Link
              href="/"
              className={`text-sm font-medium transition ${
                pathname === '/'
                  ? 'text-black'
                  : 'text-gray-500 hover:text-black'
              }`}
            >
              Catalog
            </Link>

            {/* My Orders stays visible */}
            <Link
              href="/orders"
              className={`text-sm font-medium transition ${
                pathname === '/orders'
                  ? 'text-black'
                  : 'text-gray-500 hover:text-black'
              }`}
            >
              My Orders
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:shadow-sm transition"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-5 h-5 text-gray-700"
              >
                <circle cx="9" cy="20" r="1" />
                <circle cx="17" cy="20" r="1" />
                <path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H7" />
              </svg>

              <span className="text-sm font-semibold text-gray-800">
                Cart
              </span>

              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full bg-black text-white text-[11px] font-semibold shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Profile */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center hover:bg-gray-200 transition"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-5 h-5 text-gray-700"
                >
                  <path d="M20 21a8 8 0 0 0-16 0" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden z-50">
                  
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-black">
                      My Account
                    </p>
                    <p className="text-xs text-gray-500">
                      Manage your shopping profile
                    </p>
                  </div>

                  <div className="py-2">

                    <Link
                      href="/profile"
                      className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition"
                      onClick={() => setProfileOpen(false)}
                    >
                      Shopping Profile
                    </Link>

                    <Link
                      href="/login"
                      className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition"
                      onClick={() => setProfileOpen(false)}
                    >
                      Account Settings
                    </Link>

                    <div className="border-t border-gray-100 mt-2 pt-2">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition"
                      >
                        Logout
                      </button>
                    </div>

                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </nav>
  );
}