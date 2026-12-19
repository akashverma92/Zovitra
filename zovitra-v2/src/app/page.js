'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  MapPin,
  Sparkles,
  ShieldCheck,
  Award,
  Headphones,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button, Badge, Card } from '@/components/ui';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import { getDestinations } from '@/lib/dataService';
import { SEED_DESTINATIONS } from '@/lib/seedData';

const HERO_SLIDES = [
  {
    image:
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1800&q=80',
    badge: 'EXPLORE UNCHARTED BEAUTY',
    title: "Discover India's Hidden Gems & Scenic Wonders",
    subtitle:
      'From tranquil backwaters to majestic Himalayan peaks, craft seamless journeys with verified local partners.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=1800&q=80',
    badge: 'CURATED TRAVEL EXPERIENCES',
    title: 'Handpicked Stays Across 28+ Indian States',
    subtitle:
      'Book vetted resorts, palace hotels, and mountain retreats with transparent pricing and instant confirmation.',
  },
];

const CATEGORIES = ['All', 'Beach', 'Backwaters', 'Historical', 'Mountain', 'Wildlife', 'Religious'];

export default function HomePage() {
  const router = useRouter();
  const [slideIdx, setSlideIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [destinations, setDestinations] = useState(SEED_DESTINATIONS);

  useEffect(() => {
    getDestinations().then((list) => {
      if (list?.length) setDestinations(list);
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const filtered =
    activeCategory === 'All'
      ? destinations
      : destinations.filter(
          (d) => d.category.toLowerCase() === activeCategory.toLowerCase()
        );

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/destinations?state=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/destinations');
    }
  };

  const currentSlide = HERO_SLIDES[slideIdx];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative w-full h-[74vh] min-h-[520px] max-h-[680px]">
        <div className="relative w-full h-full overflow-hidden">
          <img
            src={currentSlide.image}
            alt={currentSlide.title}
            className="w-full h-full object-cover transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-950/60 to-slate-950/85 flex flex-col items-center justify-center text-center px-4 pb-14">
            <Badge tone="lightGlass" className="mb-5 uppercase tracking-widest px-4 py-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {currentSlide.badge}
            </Badge>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white max-w-4xl leading-[1.12] tracking-tight mb-4 drop-shadow-lg">
              {currentSlide.title}
            </h1>
            <p className="text-slate-200 text-base sm:text-lg max-w-2xl leading-relaxed">
              {currentSlide.subtitle}
            </p>
          </div>

          {/* Slide Controls */}
          <button
            type="button"
            onClick={() =>
              setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white items-center justify-center hover:bg-white/25 cursor-pointer transition-all"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
            className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white items-center justify-center hover:bg-white/25 cursor-pointer transition-all"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Floating Search Bar */}
        <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 w-[92%] max-w-4xl z-20">
          <form
            onSubmit={handleSearch}
            className="bg-white/95 backdrop-blur-xl rounded-3xl p-3 sm:p-4 flex flex-col sm:flex-row items-center gap-3 shadow-2xl shadow-slate-900/20 border border-white/80"
          >
            <div className="flex-1 flex items-center gap-3.5 px-2 w-full">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="flex flex-col w-full">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Where to next?
                </label>
                <input
                  type="text"
                  placeholder="Enter state or city (e.g. Goa, Kerala, Himachal)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-0 text-slate-900 font-semibold text-base outline-none placeholder:text-slate-400 placeholder:font-normal w-full"
                />
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full sm:w-auto whitespace-nowrap">
              <Search className="w-4 h-4" />
              Explore Stays
            </Button>
          </form>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 mb-10 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hover className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-base">Verified Hotels</h4>
              <p className="text-slate-500 text-xs mt-0.5">Strict quality & cleanliness standards</p>
            </div>
          </Card>
          <Card hover className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-base">Best Price Guarantee</h4>
              <p className="text-slate-500 text-xs mt-0.5">Transparent pricing with zero hidden fees</p>
            </div>
          </Card>
          <Card hover className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-base">24/7 Traveler Assistance</h4>
              <p className="text-slate-500 text-xs mt-0.5">Dedicated concierge & instant booking support</p>
            </div>
          </Card>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-extrabold text-blue-600 tracking-wider uppercase">
              Popular Getaways
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
              Featured Destinations
            </h2>
          </div>
          <Link href="/destinations">
            <Button variant="outline" size="sm">
              View All Destinations
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap cursor-pointer border transition-all ${
                activeCategory === cat
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.slice(0, 6).map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      {/* Zovitra Advantage Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-16 px-4 mt-14 text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="text-xs font-extrabold text-cyan-400 uppercase tracking-widest">
            The Zovitra Advantage
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Redefining Indian Hospitality & Exploration
          </h2>
          <p className="text-slate-300 text-base max-w-2xl mx-auto leading-relaxed">
            Whether you seek peaceful Himalayan valleys, sun-kissed beaches, or royal palace heritage,
            Zovitra connects you directly with verified stays and real-time local partner previews.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-slate-700/70 max-w-xl mx-auto">
            <div>
              <h3 className="text-3xl font-extrabold text-white">28+</h3>
              <p className="text-xs text-cyan-400 font-semibold mt-1">States & Regions</p>
            </div>
            <div>
              <h3 className="text-3xl font-extrabold text-white">10,000+</h3>
              <p className="text-xs text-cyan-400 font-semibold mt-1">Happy Travelers</p>
            </div>
            <div>
              <h3 className="text-3xl font-extrabold text-white">4.9★</h3>
              <p className="text-xs text-cyan-400 font-semibold mt-1">Average Rating</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
