'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Briefcase, Heart, XCircle, Compass, Hotel, Ticket, Printer } from 'lucide-react';
import { Button, Card, Badge, Modal, useToast } from '@/components/ui';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import { useAuth } from '@/context/AuthContext';
import { getBookings, getDestinations, updateBookingStatus } from '@/lib/dataService';

export default function MyTripsPage() {
  const { user, wishlistIds } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [ticketTarget, setTicketTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bks, dests] = await Promise.all([
        getBookings(user?.id || null),
        getDestinations(),
      ]);
      setBookings(bks || []);
      setDestinations(dests || []);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getBookings(user?.id || null),
      getDestinations(),
    ])
      .then(([bks, dests]) => {
        if (!active) return;
        setBookings(bks || []);
        setDestinations(dests || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const savedDestinations = destinations.filter((d) =>
    wishlistIds.includes(Number(d.id))
  );

  const handleCancelBooking = async () => {
    if (!cancelTarget) return;
    try {
      await updateBookingStatus(cancelTarget.id, 'Cancelled');
      toast('Booking cancelled.', 'info');
      setCancelTarget(null);
      loadData();
    } catch (err) {
      toast(err.message || 'Unable to cancel booking.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full flex-1 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wider">
            Traveler Hub
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
            My Trips & Saved Stays
          </h1>
        </div>

        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 self-start">
          <button
            onClick={() => setTab('bookings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
              tab === 'bookings' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setTab('wishlist')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
              tab === 'wishlist' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            Wishlist ({savedDestinations.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-500 text-sm font-semibold">
          Loading your trips...
        </div>
      ) : tab === 'bookings' ? (
        bookings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookings.map((bk) => (
              <Card key={bk.id} className="p-6 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    {bk.destinations?.image_url && (
                      <img
                        src={bk.destinations.image_url}
                        alt={bk.destinations.name}
                        className="w-16 h-16 rounded-2xl object-cover shrink-0"
                      />
                    )}
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {bk.destinations?.name || `Destination #${bk.destination_id}`}
                      </h3>
                      {(bk.stay_name || bk.stays?.name) && (
                        <p className="text-xs font-bold text-blue-700 flex items-center gap-1 mt-0.5">
                          <Hotel className="w-3.5 h-3.5 shrink-0" />
                          <span>{bk.stay_name || bk.stays?.name}</span>
                        </p>
                      )}
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-blue-600" />
                        {bk.stays?.address || bk.destinations?.state || 'India'}
                      </p>
                    </div>
                  </div>
                  <Badge
                    tone={
                      bk.status === 'Confirmed'
                        ? 'emerald'
                        : bk.status === 'Cancelled'
                        ? 'rose'
                        : 'amber'
                    }
                  >
                    {bk.status}
                  </Badge>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold block">Guest</span>
                    <span className="font-bold text-slate-900">
                      {bk.full_name} ({bk.guests} guests)
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block">Room & Meal</span>
                    <span className="font-bold text-slate-900">
                      {bk.room_type} • {bk.meal_preference}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block">Stay Dates</span>
                    <span className="font-bold text-slate-900 inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-blue-600" />
                      {bk.check_in} → {bk.check_out}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block">Total Paid</span>
                    <span className="font-extrabold text-slate-900">
                      ₹{Number(bk.total_amount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    variant="teal"
                    size="sm"
                    onClick={() => setTicketTarget(bk)}
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    E-Ticket
                  </Button>
                  <Link href={`/destinations/${bk.destination_id}`}>
                    <Button variant="outline" size="sm">View Place</Button>
                  </Link>
                  {bk.status !== 'Cancelled' && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setCancelTarget(bk)}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel Trip
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center max-w-lg mx-auto">
            <Compass className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-slate-900">No Bookings Yet</h3>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              Explore top Indian getaways and reserve your first verified stay.
            </p>
            <Link href="/destinations">
              <Button>Explore Destinations</Button>
            </Link>
          </Card>
        )
      ) : savedDestinations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {savedDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center max-w-lg mx-auto">
          <Heart className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-extrabold text-slate-900">Your Wishlist is Empty</h3>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Tap the heart icon on any destination card to save it here.
          </p>
          <Link href="/destinations">
            <Button>Browse Destinations</Button>
          </Link>
        </Card>
      )}

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Hotel Reservation?"
        subtitle={cancelTarget?.destinations?.name}
      >
        <p className="text-sm text-slate-600 mb-6">
          Are you sure you want to cancel your stay from{' '}
          <span className="font-bold">{cancelTarget?.check_in}</span> to{' '}
          <span className="font-bold">{cancelTarget?.check_out}</span>?
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setCancelTarget(null)}>
            Keep Reservation
          </Button>
          <Button variant="dangerSolid" onClick={handleCancelBooking}>
            Confirm Cancellation
          </Button>
        </div>
      </Modal>

      <Modal
        open={Boolean(ticketTarget)}
        onClose={() => setTicketTarget(null)}
        title="Zovitra Verified E-Ticket"
        subtitle={
          ticketTarget
            ? `Ref #ZOV-${String(ticketTarget.id).slice(-6).toUpperCase()}`
            : ''
        }
      >
        {ticketTarget && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Property / Stay
                </p>
                <h4 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {ticketTarget.stay_name ||
                    ticketTarget.stays?.name ||
                    ticketTarget.destinations?.name ||
                    'Verified Partner Stay'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {ticketTarget.stays?.address ||
                    `${ticketTarget.destinations?.name || ''}, ${ticketTarget.destinations?.state || 'India'}`}
                </p>
              </div>
              <Badge
                tone={
                  ticketTarget.status === 'Confirmed'
                    ? 'emerald'
                    : ticketTarget.status === 'Cancelled'
                    ? 'rose'
                    : 'amber'
                }
              >
                {ticketTarget.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-white border border-slate-200 rounded-2xl p-4">
              <div>
                <span className="text-slate-400 font-semibold block">Primary Guest</span>
                <span className="font-bold text-slate-900">
                  {ticketTarget.full_name} ({ticketTarget.guests} guests)
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">Contact</span>
                <span className="font-bold text-slate-900">{ticketTarget.contact || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">Check-in</span>
                <span className="font-bold text-slate-900">{ticketTarget.check_in}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">Check-out</span>
                <span className="font-bold text-slate-900">{ticketTarget.check_out}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">Room &amp; Meal</span>
                <span className="font-bold text-slate-900">
                  {ticketTarget.room_type} • {ticketTarget.meal_preference}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">Payment</span>
                <span className="font-bold text-slate-900">
                  {ticketTarget.payment_method} — ₹
                  {Number(ticketTarget.total_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setTicketTarget(null)}>
                Close
              </Button>
              <Button
                variant="teal"
                onClick={() => {
                  if (typeof window !== 'undefined') window.print();
                }}
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
