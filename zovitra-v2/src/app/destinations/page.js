'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X, Compass } from 'lucide-react';
import { Button, Select } from '@/components/ui';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import { getDestinations } from '@/lib/dataService';

const CATEGORIES = ['All', 'Beach', 'Mountain', 'Backwaters', 'Historical', 'Wildlife', 'Religious'];

function DestinationsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('state') || searchParams.get('search') || '';

  const [destinations, setDestinations] = useState([]);
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('rating');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDestinations()
      .then((list) => setDestinations(list || []))
      .finally(() => setLoading(false));
  }, []);

  let filtered = [...destinations];

  if (searchTerm.trim()) {
    const q = searchTerm.toLowerCase();
    filtered = filtered.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q)
    );
  }

  if (selectedCategory !== 'All') {
    filtered = filtered.filter(
      (d) => d.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }

  if (sortBy === 'price_asc') {
    filtered.sort((a, b) => Number(a.price_per_night) - Number(b.price_per_night));
  } else if (sortBy === 'price_desc') {
    filtered.sort((a, b) => Number(b.price_per_night) - Number(a.price_per_night));
  } else {
    filtered.sort((a, b) => Number(b.rating) - Number(a.rating));
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-extrabold text-cyan-400 tracking-widest uppercase">
            Explore India
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Find Your Perfect Destination
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Search verified stays, heritage cities, hill stations, and coastal escapes across India.
          </p>

          <div className="bg-white rounded-2xl p-2.5 flex items-center gap-3 shadow-2xl max-w-xl mx-auto mt-6">
            <Search className="w-5 h-5 text-blue-600 ml-2 shrink-0" />
            <input
              type="text"
              placeholder="Search by state, city, or destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent border-0 text-slate-900 font-semibold text-sm sm:text-base outline-none placeholder:text-slate-400 placeholder:font-normal"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1">
        {/* Filter & Sort Controls */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              Categories:
            </span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer border transition-all ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full lg:w-52">
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="py-2 text-xs">
              <option value="rating">Sort: Top Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </Select>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-extrabold text-slate-900">
            {searchTerm ? `Results for "${searchTerm}"` : `${selectedCategory} Destinations`}
            <span className="text-sm font-semibold text-slate-500 ml-2">
              ({filtered.length} {filtered.length === 1 ? 'place' : 'places'})
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-500">
            <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold">Loading destinations...</p>
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-md mx-auto my-8">
            <Compass className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-slate-900 mb-1">No Destinations Found</h3>
            <p className="text-sm text-slate-500 mb-6">
              No places match your current search or category filters.
            </p>
            <Button
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
              }}
            >
              Reset Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DestinationsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-slate-500">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold">Loading explorer...</p>
        </div>
      }
    >
      <DestinationsContent />
    </Suspense>
  );
}
