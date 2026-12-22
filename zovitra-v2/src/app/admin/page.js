'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  User,
  MapPin,
  CalendarCheck,
  Camera,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  LogOut,
  ArrowLeft,
  Hotel,
} from 'lucide-react';
import { Button, Badge, Input, Select, Textarea, Modal, useToast } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import {
  getAdminStats,
  getDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
  getStays,
  moderateStay,
  deleteStay,
  getPartnerPhotos,
  moderatePartnerPhoto,
  getBookings,
  updateBookingStatus,
} from '@/lib/dataService';

const EMPTY_DEST = {
  name: '',
  state: '',
  location: '',
  category: 'Beach',
  description: '',
  best_time_to_visit: 'October to March',
  activities: '',
  image_url: '',
  rating: 4.8,
  price_per_night: 4999,
};

export default function AdminDashboardPage() {
  const { user, login, logout, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState('destinations');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDestinations: 0,
    totalStays: 0,
    pendingStays: 0,
    totalBookings: 0,
    pendingPhotos: 0,
  });
  const [destinations, setDestinations] = useState([]);
  const [stays, setStays] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [destForm, setDestForm] = useState(EMPTY_DEST);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteStayTarget, setDeleteStayTarget] = useState(null);

  const loadAll = useCallback(async () => {
    const [st, dests, stayList, ph, bks] = await Promise.all([
      getAdminStats(),
      getDestinations(),
      getStays({ includeAll: true }),
      getPartnerPhotos(null, true),
      getBookings(null, true),
    ]);
    setStats(st);
    setDestinations(dests || []);
    setStays(stayList || []);
    setPhotos(ph || []);
    setBookings(bks || []);
  }, []);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    Promise.all([
      getAdminStats(),
      getDestinations(),
      getStays({ includeAll: true }),
      getPartnerPhotos(null, true),
      getBookings(null, true),
    ]).then(([st, dests, stayList, ph, bks]) => {
      if (!active) return;
      setStats(st);
      setDestinations(dests || []);
      setStays(stayList || []);
      setPhotos(ph || []);
      setBookings(bks || []);
    });
    return () => {
      active = false;
    };
  }, [user?.role]);

  const handleDemoAdminSignIn = async () => {
    try {
      await login({ email: 'admin@zovitra.com', password: 'admin123' });
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Checking administrator access...
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-white">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">Admin Access Required</h1>
            <p className="text-slate-400 text-xs mt-1">
              Sign in with an administrator account to manage destinations, partner photos, and bookings.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            {!isSupabaseConfigured && (
              <Button onClick={handleDemoAdminSignIn} className="w-full">
                Sign In as Demo Admin
              </Button>
            )}
            <Link href="/login">
              <Button variant="outline" className="w-full">Go to Sign In Page</Button>
            </Link>
            <Link href="/" className="text-xs text-slate-400 hover:text-white pt-1 inline-flex items-center justify-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingId(null);
    setDestForm(EMPTY_DEST);
    setModalOpen(true);
  };

  const openEditModal = (dest) => {
    setEditingId(dest.id);
    setDestForm({
      name: dest.name,
      state: dest.state,
      location: dest.location,
      category: dest.category,
      description: dest.description,
      best_time_to_visit: dest.best_time_to_visit,
      activities: dest.activities,
      image_url: dest.image_url,
      rating: dest.rating,
      price_per_night: dest.price_per_night,
    });
    setModalOpen(true);
  };

  const handleSaveDestination = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...destForm,
        rating: Number(destForm.rating) || 4.8,
        price_per_night: Number(destForm.price_per_night) || 4999,
      };
      if (editingId) {
        await updateDestination(editingId, payload);
        toast('Destination updated!');
      } else {
        await createDestination(payload);
        toast('New destination added!');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      toast(err.message || 'Failed to save destination', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDestination(deleteTarget.id);
      toast('Destination deleted.', 'info');
      setDeleteTarget(null);
      loadAll();
    } catch (err) {
      toast(err.message || 'Failed to delete destination', 'error');
    }
  };

  const handleStayDecision = async (stayId, decision) => {
    try {
      await moderateStay(stayId, decision);
      toast(`Property ${decision}!`, decision === 'approved' ? 'success' : 'info');
      loadAll();
    } catch (err) {
      toast(err.message || 'Failed to update property status', 'error');
    }
  };

  const handleDeleteStayConfirm = async () => {
    if (!deleteStayTarget) return;
    try {
      await deleteStay(deleteStayTarget.id);
      toast('Property removed.', 'info');
      setDeleteStayTarget(null);
      loadAll();
    } catch (err) {
      toast(err.message || 'Failed to delete property', 'error');
    }
  };

  const handlePhotoDecision = async (photoId, decision) => {
    try {
      await moderatePartnerPhoto(photoId, decision);
      toast(`Photo ${decision}!`, decision === 'approved' ? 'success' : 'info');
      loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, status);
      toast(`Booking marked as ${status}.`);
      loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Admin Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold text-white">Zovitra Admin</span>
              <span className="text-[10px] font-bold bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full uppercase">
                CRUD Panel
              </span>
            </div>
            <p className="text-xs text-slate-400">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700">
              View Public Site
            </Button>
          </Link>
          <Button variant="danger" size="sm" onClick={logout}>
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        {/* Analytics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Users</p>
              <p className="text-2xl font-extrabold text-white">{stats.totalUsers}</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Destinations</p>
              <p className="text-2xl font-extrabold text-white">{stats.totalDestinations}</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Hotel className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Stays ({stats.pendingStays || 0} pending)</p>
              <p className="text-2xl font-extrabold text-white">{stats.totalStays || 0}</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Bookings</p>
              <p className="text-2xl font-extrabold text-white">{stats.totalBookings}</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Pending Photos</p>
              <p className="text-2xl font-extrabold text-white">{stats.pendingPhotos}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'destinations', label: `Destinations (${destinations.length})` },
              { id: 'stays', label: `Partner Stays (${stays.length})` },
              { id: 'photos', label: `Partner Photos (${photos.length})` },
              { id: 'bookings', label: `Bookings (${bookings.length})` },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  tab === item.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'destinations' && (
            <Button size="sm" onClick={openCreateModal}>
              <Plus className="w-4 h-4" />
              Add Destination
            </Button>
          )}
        </div>

        {/* Tab 1: Destinations CRUD */}
        {tab === 'destinations' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <div
                key={dest.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col"
              >
                <div className="relative h-44">
                  <img
                    src={dest.image_url}
                    alt={dest.name}
                    className="w-full h-full object-cover"
                  />
                  <Badge tone="darkGlass" className="absolute top-3 left-3 text-[10px] uppercase">
                    {dest.category}
                  </Badge>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-base font-extrabold text-white">{dest.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {dest.location}, {dest.state} • ₹{Number(dest.price_per_night).toLocaleString('en-IN')}/night
                  </p>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 flex-1">
                    {dest.description}
                  </p>
                  <div className="flex gap-2 mt-4 pt-3 border-t border-slate-800">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditModal(dest)}
                      className="flex-1 bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteTarget(dest)}
                      className="bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Partner Stays Moderation */}
        {tab === 'stays' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {stays.map((stay) => {
              const dest =
                stay.destinations ||
                destinations.find((d) => Number(d.id) === Number(stay.destination_id));
              return (
                <div
                  key={stay.id}
                  className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col"
                >
                  <div className="relative h-44">
                    <img
                      src={stay.image_url || dest?.image_url}
                      alt={stay.name}
                      className="w-full h-full object-cover"
                    />
                    <Badge
                      tone={
                        stay.status === 'approved'
                          ? 'emerald'
                          : stay.status === 'rejected'
                          ? 'rose'
                          : 'amber'
                      }
                      className="absolute top-3 right-3 uppercase text-[10px]"
                    >
                      {stay.status}
                    </Badge>
                    <Badge tone="darkGlass" className="absolute top-3 left-3 text-[10px]">
                      {stay.property_type}
                    </Badge>
                  </div>
                  <div className="p-5 space-y-2 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-white">{stay.name}</h3>
                      <span className="text-xs font-extrabold text-cyan-400 shrink-0">
                        ₹{Number(stay.price_per_night || 0).toLocaleString('en-IN')}/night
                      </span>
                    </div>
                    <p className="text-xs text-blue-400 font-semibold">
                      {dest?.name || `Destination #${stay.destination_id}`} • By {stay.partner_name}
                    </p>
                    <p className="text-xs text-slate-400 line-clamp-1">{stay.address}</p>
                    <p className="text-xs text-slate-400 line-clamp-2 flex-1">
                      {stay.description}
                    </p>
                    <div className="flex gap-2 pt-3 border-t border-slate-800">
                      <Button
                        size="sm"
                        variant="teal"
                        onClick={() => handleStayDecision(stay.id, 'approved')}
                        className="flex-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="dangerSolid"
                        onClick={() => handleStayDecision(stay.id, 'rejected')}
                        className="flex-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setDeleteStayTarget(stay)}
                        className="bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Partner Photo Moderation */}
        {tab === 'photos' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.map((photo) => {
              const dest = destinations.find((d) => Number(d.id) === Number(photo.destination_id));
              return (
                <div
                  key={photo.id}
                  className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col"
                >
                  <div className="relative h-44">
                    <img
                      src={photo.image_url}
                      alt={photo.caption || 'Partner photo'}
                      className="w-full h-full object-cover"
                    />
                    <Badge
                      tone={
                        photo.status === 'approved'
                          ? 'emerald'
                          : photo.status === 'rejected'
                          ? 'rose'
                          : 'amber'
                      }
                      className="absolute top-3 right-3 uppercase text-[10px]"
                    >
                      {photo.status}
                    </Badge>
                  </div>
                  <div className="p-5 space-y-2 flex-1 flex flex-col">
                    <p className="text-sm font-bold text-white">{photo.partner_name}</p>
                    <p className="text-xs text-blue-400 font-semibold">
                      {dest?.name || `Destination #${photo.destination_id}`}
                    </p>
                    <p className="text-xs text-slate-400 flex-1">{photo.caption || 'No caption'}</p>
                    <div className="flex gap-2 pt-3 border-t border-slate-800">
                      <Button
                        size="sm"
                        variant="teal"
                        onClick={() => handlePhotoDecision(photo.id, 'approved')}
                        className="flex-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="dangerSolid"
                        onClick={() => handlePhotoDecision(photo.id, 'rejected')}
                        className="flex-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Bookings Management */}
        {tab === 'bookings' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center text-slate-400 text-sm">
                No hotel bookings recorded yet.
              </div>
            ) : (
              bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <h4 className="text-base font-extrabold text-white">{bk.full_name}</h4>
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
                    <p className="text-xs text-slate-400">
                      {bk.destinations?.name || `Destination #${bk.destination_id}`}
                      {(bk.stay_name || bk.stays?.name) && (
                        <>
                          {' '}• <span className="text-blue-400 font-semibold">{bk.stay_name || bk.stays?.name}</span>
                        </>
                      )}{' '}
                      • {bk.check_in} → {bk.check_out} • {bk.guests} guests • {bk.room_type}
                    </p>
                    <p className="text-xs font-bold text-cyan-400">
                      ₹{Number(bk.total_amount || 0).toLocaleString('en-IN')} ({bk.payment_method})
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="teal"
                      onClick={() => handleBookingStatus(bk.id, 'Confirmed')}
                    >
                      Confirm
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBookingStatus(bk.id, 'Pending')}
                      className="bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                    >
                      Pending
                    </Button>
                    <Button
                      size="sm"
                      variant="dangerSolid"
                      onClick={() => handleBookingStatus(bk.id, 'Cancelled')}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Add / Edit Destination Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Destination' : 'Add New Destination'}
        subtitle="Changes update the Destinations catalog immediately"
      >
        <form onSubmit={handleSaveDestination} className="space-y-4">
          <Input
            label="Destination Name"
            value={destForm.name}
            onChange={(e) => setDestForm({ ...destForm, name: e.target.value })}
            placeholder="e.g. Udaipur Lake Palace"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="State"
              value={destForm.state}
              onChange={(e) => setDestForm({ ...destForm, state: e.target.value })}
              placeholder="e.g. Rajasthan"
              required
            />
            <Input
              label="City / Location"
              value={destForm.location}
              onChange={(e) => setDestForm({ ...destForm, location: e.target.value })}
              placeholder="e.g. Udaipur"
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Category"
              value={destForm.category}
              onChange={(e) => setDestForm({ ...destForm, category: e.target.value })}
            >
              <option value="Beach">Beach</option>
              <option value="Mountain">Mountain</option>
              <option value="Backwaters">Backwaters</option>
              <option value="Historical">Historical</option>
              <option value="Wildlife">Wildlife</option>
              <option value="Religious">Religious</option>
            </Select>
            <Input
              label="Price / Night (₹)"
              type="number"
              value={destForm.price_per_night}
              onChange={(e) => setDestForm({ ...destForm, price_per_night: e.target.value })}
              required
            />
            <Input
              label="Rating"
              type="number"
              step="0.1"
              min="1"
              max="5"
              value={destForm.rating}
              onChange={(e) => setDestForm({ ...destForm, rating: e.target.value })}
              required
            />
          </div>
          <Input
            label="Cover Image URL"
            value={destForm.image_url}
            onChange={(e) => setDestForm({ ...destForm, image_url: e.target.value })}
            placeholder="https://images.unsplash.com/..."
            required
          />
          <Input
            label="Best Time to Visit"
            value={destForm.best_time_to_visit}
            onChange={(e) => setDestForm({ ...destForm, best_time_to_visit: e.target.value })}
          />
          <Input
            label="Activities"
            value={destForm.activities}
            onChange={(e) => setDestForm({ ...destForm, activities: e.target.value })}
            placeholder="Boating, Palace Walks, Sightseeing"
          />
          <Textarea
            label="Description"
            rows={3}
            value={destForm.description}
            onChange={(e) => setDestForm({ ...destForm, description: e.target.value })}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingId ? 'Save Changes' : 'Create Destination'}</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Destination?"
        subtitle={deleteTarget?.name}
      >
        <p className="text-sm text-slate-600 mb-6">
          This will permanently remove <span className="font-bold">{deleteTarget?.name}</span> from
          the catalog.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="dangerSolid" onClick={handleDeleteConfirm}>
            Delete Destination
          </Button>
        </div>
      </Modal>

      {/* Delete Stay Confirmation Modal */}
      <Modal
        open={Boolean(deleteStayTarget)}
        onClose={() => setDeleteStayTarget(null)}
        title="Delete Partner Stay?"
        subtitle={deleteStayTarget?.name}
      >
        <p className="text-sm text-slate-600 mb-6">
          This will permanently remove <span className="font-bold">{deleteStayTarget?.name}</span>{' '}
          from the marketplace stays catalog.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteStayTarget(null)}>
            Cancel
          </Button>
          <Button variant="dangerSolid" onClick={handleDeleteStayConfirm}>
            Delete Stay
          </Button>
        </div>
      </Modal>
    </div>
  );
}
