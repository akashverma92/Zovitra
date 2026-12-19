'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Mail, Phone, MapPin, ArrowUp, Database } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith('/admin') || pathname === '/login' || pathname === '/register' || pathname === '/forgot-password') {
    return null;
  }

  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-8 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-2xl font-extrabold text-white tracking-tight">
                Zovitra<span className="text-blue-500">.</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed">
              Discover India&apos;s hidden gems, verified luxury stays, and curated cultural experiences built on Next.js & Supabase.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-semibold text-slate-400">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isSupabaseConfigured ? 'Connected: Supabase Cloud' : 'Mode: Local Demo Store'}</span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="text-slate-400 hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/destinations" className="text-slate-400 hover:text-white transition-colors">Destinations</Link></li>
              <li><Link href="/my-trips" className="text-slate-400 hover:text-white transition-colors">My Trips & Wishlist</Link></li>
              <li><Link href="/partner-upload" className="text-slate-400 hover:text-white transition-colors">Partner Portal</Link></li>
              <li><Link href="/about" className="text-slate-400 hover:text-white transition-colors">About Zovitra</Link></li>
            </ul>
          </div>

          {/* Popular Regions */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Popular Regions</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/destinations?state=Goa" className="text-slate-400 hover:text-white transition-colors">Goa Beaches</Link></li>
              <li><Link href="/destinations?state=Kerala" className="text-slate-400 hover:text-white transition-colors">Kerala Backwaters</Link></li>
              <li><Link href="/destinations?state=Himachal Pradesh" className="text-slate-400 hover:text-white transition-colors">Himachal Valleys</Link></li>
              <li><Link href="/destinations?state=Rajasthan" className="text-slate-400 hover:text-white transition-colors">Rajasthan Heritage</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Contact</h4>
            <div className="space-y-3 text-sm text-slate-400">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <span>123 Travel Street, Wanderlust City, India</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-500 shrink-0" />
                <span>info@zovitra.com</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-500 shrink-0" />
                <span>+91 9876543210</span>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Zovitra Travel Platform. All Rights Reserved.</p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-xl border border-slate-800 cursor-pointer transition-colors"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
