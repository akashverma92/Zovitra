'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Star, Heart, ArrowRight } from 'lucide-react';
import { Card, Badge } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';

export function DestinationCard({ destination }) {
  const { wishlistIds, toggleWishlist } = useAuth();
  const isSaved = wishlistIds.includes(Number(destination.id));

  return (
    <Card hover className="overflow-hidden flex flex-col group">
      <div className="relative h-56 w-full overflow-hidden">
        <img
          src={destination.image_url}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
        <Badge tone="darkGlass" className="absolute top-4 left-4 uppercase tracking-wider text-[11px]">
          {destination.category}
        </Badge>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(destination.id);
          }}
          className={`absolute top-4 right-4 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center cursor-pointer transition-all ${
            isSaved
              ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
              : 'bg-white/85 text-slate-600 hover:text-rose-500 hover:bg-white'
          }`}
          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
        </button>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">
            <MapPin className="w-3.5 h-3.5" />
            {destination.state}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-900">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {destination.rating}
          </span>
        </div>

        <h3 className="text-lg font-extrabold text-slate-900 mb-1.5 line-clamp-1">
          {destination.name}
        </h3>
        <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-5 flex-1">
          {destination.description}
        </p>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Starting from
            </span>
            <span className="text-lg font-extrabold text-slate-900">
              ₹{Number(destination.price_per_night || 4999).toLocaleString('en-IN')}
              <small className="text-xs font-medium text-slate-500"> / night</small>
            </span>
          </div>

          <Link
            href={`/destinations/${destination.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white text-xs font-bold transition-colors"
          >
            <span>Explore</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
