'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin,
  Calendar,
  Activity,
  Camera,
  Hotel,
  ArrowLeft,
  Star,
  Sparkles,
  CheckCircle2,
  Share2,
  Heart,
  Users,
  BedDouble,
} from 'lucide-react';
import { Button, Badge, Card, useToast } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { getDestinationById, getPartnerPhotos, getStays } from '@/lib/dataService';

function DestinationDetailContent() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { wishlistIds, toggleWishlist } = useAuth();

  const [destination, setDestination] = useState(null);
  const [stays, setStays] = useState([]);
  const [selectedStayId, setSelectedStayId] = useState(null);
  const [stayTypeFilter, setStayTypeFilter] = useState('All');
  const [partnerPhotos, setPartnerPhotos] = useState([]);
  const [nights, setNights] = useState(2);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getDestinationById(id),
      getStays({ destinationId: id }),
      getPartnerPhotos(id, false),
    ])
      .then(([dest, stayList, photos]) => {
        setDestination(dest);
        const list = stayList || [];
        setStays(list);
        setSelectedStayId(list[0]?.id ?? null);
        setPartnerPhotos(photos || []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-500">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-3" />
        <p className="text-sm font-semibold">Loading destination details...</p>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="max-w-lg mx-auto my-20 p-10 bg-white rounded-3xl border border-slate-200 text-center space-y-4">
        <h2 className="text-2xl font-extrabold text-slate-900">Destination Not Found</h2>
        <Link href="/destinations">
          <Button>
            <ArrowLeft className="w-4 h-4" />
            Back to Destinations
          </Button>
        </Link>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(Number(destination.id));
  const selectedStay = stays.find((s) => Number(s.id) === Number(selectedStayId)) || stays[0] || null;
  const nightly = Number(selectedStay?.price_per_night || destination.price_per_night || 4999);
  const estimatedTotal = nightly * nights;

  const stayTypes = ['All', ...new Set(stays.map((s) => s.property_type).filter(Boolean))];
  const filteredStays =
    stayTypeFilter === 'All'
      ? stays
      : stays.filter((s) => s.property_type === stayTypeFilter);

  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast('Destination link copied to clipboard!', 'info');
    }
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Sub-navigation */}
      <div className="bg-white border-b border-slate-200 py-3.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            All Destinations
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleWishlist(destination.id)}
              className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                isSaved
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500' : ''}`} />
            </button>
            <button
              onClick={handleShare}
              className="w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Share link"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <section className="relative w-full h-[46vh] min-h-[340px] flex items-end">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={destination.image_url}
            alt={destination.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-8 w-full text-white">
          <div className="flex items-center gap-2.5 mb-3">
            <Badge tone="blue" className="bg-blue-600 text-white border-blue-500 uppercase">
              {destination.category}
            </Badge>
            <Badge tone="lightGlass" className="text-white">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {destination.rating}
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-2">
            {destination.name}
          </h1>
          <p className="text-slate-200 font-medium text-base flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-cyan-400" />
            {destination.location}, {destination.state}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-7">
              <div className="flex items-center gap-2.5 mb-3">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-extrabold text-slate-900">About The Experience</h2>
              </div>
              <p className="text-slate-600 text-base leading-relaxed">
                {destination.description}
              </p>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Card className="p-6">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-extrabold text-slate-900">Best Time to Visit</h3>
                </div>
                <p className="text-sm font-semibold text-slate-700">
                  {destination.best_time_to_visit}
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <Activity className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-extrabold text-slate-900">Top Activities</h3>
                </div>
                <p className="text-sm font-semibold text-slate-700">{destination.activities}</p>
              </Card>
            </div>

            {/* Available Stays & Hotels */}
            <Card className="p-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <Hotel className="w-5 h-5 text-blue-600" />
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Available Stays &amp; Hotels
                    </h2>
                    <Badge tone="blue">{stays.length} Stays</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Select any verified partner property to update your live price estimate or book directly.
                  </p>
                </div>
                <Link
                  href="/partner-upload"
                  className="text-xs font-bold text-teal-600 hover:underline shrink-0"
                >
                  + List Your Property
                </Link>
              </div>

              {stayTypes.length > 2 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {stayTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setStayTypeFilter(type)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        stayTypeFilter === type
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              )}

              {filteredStays.length > 0 ? (
                <div className="space-y-4">
                  {filteredStays.map((stay) => {
                    const isSelected = selectedStay && Number(selectedStay.id) === Number(stay.id);
                    const amenityList = Array.isArray(stay.amenities)
                      ? stay.amenities
                      : String(stay.amenities || '')
                          .split(',')
                          .map((a) => a.trim())
                          .filter(Boolean);

                    return (
                      <div
                        key={stay.id}
                        onClick={() => setSelectedStayId(stay.id)}
                        className={`rounded-2xl border p-4 transition-all cursor-pointer flex flex-col sm:flex-row gap-4 ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/15'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <img
                          src={stay.image_url || destination.image_url}
                          alt={stay.name}
                          className="w-full sm:w-44 h-40 sm:h-36 object-cover rounded-xl shrink-0"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge tone="slate">{stay.property_type || 'Hotel'}</Badge>
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                  {stay.rating || '4.8'}
                                </span>
                                {isSelected && <Badge tone="blue">Selected</Badge>}
                              </div>
                              <div className="text-right">
                                <span className="text-lg font-extrabold text-slate-900">
                                  ₹{Number(stay.price_per_night || 0).toLocaleString('en-IN')}
                                </span>
                                <span className="text-xs text-slate-500 font-medium"> / night</span>
                              </div>
                            </div>

                            <h3 className="text-base font-extrabold text-slate-900 mt-1.5">
                              {stay.name}
                            </h3>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{stay.address || `${destination.name}, ${destination.state}`}</span>
                            </p>
                            {stay.description && (
                              <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                                {stay.description}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                                <Users className="w-3 h-3" /> Up to {stay.max_guests || 2} guests
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                                <BedDouble className="w-3 h-3" /> {stay.rooms_available || 5} rooms left
                              </span>
                              {amenityList.slice(0, 3).map((item) => (
                                <span
                                  key={item}
                                  className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>

                            <Link
                              href={`/book/${destination.id}?stay=${stay.id}&nights=${nights}`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Button size="sm" variant={isSelected ? 'primary' : 'outline'}>
                                Select &amp; Book
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-sm text-slate-500 mb-3">
                    No approved partner stays match this filter in {destination.name}.
                  </p>
                  {stayTypeFilter !== 'All' ? (
                    <Button variant="outline" size="sm" onClick={() => setStayTypeFilter('All')}>
                      Show All Stays
                    </Button>
                  ) : (
                    <Link href="/partner-upload">
                      <Button variant="teal" size="sm">List Your Stay Here</Button>
                    </Link>
                  )}
                </div>
              )}
            </Card>

            {/* Approved Live Partner Photos */}
            <Card className="p-7">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <Camera className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-extrabold text-slate-900">Verified Partner Photos</h2>
                </div>
                <Link href="/partner-upload" className="text-xs font-bold text-teal-600 hover:underline">
                  + Submit Partner Photo
                </Link>
              </div>

              {partnerPhotos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {partnerPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative rounded-2xl overflow-hidden border border-slate-200 group"
                    >
                      <img
                        src={photo.image_url}
                        alt={photo.caption || 'Partner photo'}
                        className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="p-3 bg-white">
                        <p className="text-xs font-bold text-slate-900">{photo.partner_name}</p>
                        {photo.caption && (
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{photo.caption}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-sm text-slate-500 mb-3">
                    No approved partner photos yet for {destination.name}.
                  </p>
                  <Link href="/partner-upload">
                    <Button variant="teal" size="sm">Upload Partner Photos</Button>
                  </Link>
                </div>
              )}
            </Card>
          </div>

          {/* Sticky Booking Sidebar */}
          <aside>
            <Card className="p-6 shadow-xl sticky top-24">
              <div className="flex items-start justify-between pb-4 mb-5 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {selectedStay ? 'Selected Stay Rate' : 'Starting Price'}
                  </span>
                  <div className="text-2xl font-extrabold text-slate-900">
                    ₹{nightly.toLocaleString('en-IN')}
                    <small className="text-xs font-medium text-slate-500"> / night</small>
                  </div>
                  {selectedStay && (
                    <p className="text-xs font-bold text-blue-700 mt-1 line-clamp-1">
                      {selectedStay.name}
                    </p>
                  )}
                </div>
                <Badge tone="emerald">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Instant
                </Badge>
              </div>

              {/* Quick Estimator */}
              <div className="bg-slate-50 rounded-2xl p-4 mb-5 space-y-3 border border-slate-200/70">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Estimate Stay Duration</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setNights((n) => Math.max(1, n - 1))}
                      className="w-6 h-6 rounded-lg bg-white border border-slate-200 font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span>{nights} night{nights > 1 ? 's' : ''}</span>
                    <button
                      type="button"
                      onClick={() => setNights((n) => Math.min(14, n + 1))}
                      className="w-6 h-6 rounded-lg bg-white border border-slate-200 font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                  <span>Estimated Total</span>
                  <span>₹{estimatedTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="space-y-2.5 mb-6 text-sm font-semibold text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Free cancellation up to 48h prior
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Verified local property partners
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  24/7 traveler concierge support
                </div>
              </div>

              <Button
                size="lg"
                className="w-full"
                onClick={() =>
                  router.push(
                    selectedStay
                      ? `/book/${destination.id}?stay=${selectedStay.id}&nights=${nights}`
                      : `/book/${destination.id}?nights=${nights}`
                  )
                }
              >
                <Hotel className="w-4 h-4" />
                {selectedStay ? `Book ${selectedStay.name}` : 'Reserve Hotel Stay'}
              </Button>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function DestinationDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-500">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-3" />
          <p className="text-sm font-semibold">Loading destination...</p>
        </div>
      }
    >
      <DestinationDetailContent />
    </Suspense>
  );
}
