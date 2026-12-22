'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Building2,
  UploadCloud,
  Image as ImageIcon,
  Clock,
  ShieldAlert,
  Hotel,
  CalendarCheck,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Users,
  BedDouble,
  Check,
  X,
} from 'lucide-react';
import {
  Button,
  Card,
  Input,
  Select,
  Textarea,
  Badge,
  Modal,
  useToast,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import {
  getDestinations,
  getPartnerPhotos,
  uploadPartnerPhotos,
  getStays,
  uploadSingleStayImage,
  createStay,
  updateStay,
  deleteStay,
  getPartnerBookings,
  getBookings,
  updateBookingStatus,
} from '@/lib/dataService';

const EMPTY_STAY = {
  destination_id: '',
  name: '',
  property_type: 'Boutique Hotel',
  address: '',
  description: '',
  price_per_night: 4500,
  max_guests: 2,
  rooms_available: 4,
  amenities: 'Free Wi-Fi, Breakfast Included, Air Conditioning',
  image_url: '',
};

const PROPERTY_TYPES = [
  'Boutique Hotel',
  'Beachfront Resort',
  'Mountain Chalet',
  'Heritage Haveli',
  'Luxury Houseboat',
  'Homestay',
  'Eco Lodge',
];

export default function PartnerPortalPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState('stays');
  const [destinations, setDestinations] = useState([]);
  const [stays, setStays] = useState([]);
  const [partnerBookings, setPartnerBookings] = useState([]);
  const [recentPhotos, setRecentPhotos] = useState([]);

  // Stay form state
  const [editingStayId, setEditingStayId] = useState(null);
  const [stayForm, setStayForm] = useState(EMPTY_STAY);
  const [stayImageFile, setStayImageFile] = useState(null);
  const [savingStay, setSavingStay] = useState(false);
  const [deleteStayTarget, setDeleteStayTarget] = useState(null);

  // Destination photo upload state
  const [selectedId, setSelectedId] = useState('');
  const [partnerName, setPartnerName] = useState(null);
  const [caption, setCaption] = useState('');
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const effectivePartnerName = partnerName ?? user?.username ?? '';
  const canUpload = Boolean(user && (user.role === 'partner' || user.role === 'admin'));

  const loadData = useCallback(async () => {
    const isAdmin = user?.role === 'admin';
    const [dests, photos, partnerStays, bookingsList] = await Promise.all([
      getDestinations(),
      getPartnerPhotos(null, true),
      user
        ? getStays({
            partnerId: isAdmin ? null : user.id,
            includeAll: true,
          })
        : Promise.resolve([]),
      user
        ? isAdmin
          ? getBookings(null, true)
          : getPartnerBookings(user.id)
        : Promise.resolve([]),
    ]);
    setDestinations(dests || []);
    setRecentPhotos(photos || []);
    setStays(partnerStays || []);
    setPartnerBookings(bookingsList || []);
  }, [user]);

  useEffect(() => {
    let active = true;
    const isAdmin = user?.role === 'admin';
    Promise.all([
      getDestinations(),
      getPartnerPhotos(null, true),
      user
        ? getStays({
            partnerId: isAdmin ? null : user.id,
            includeAll: true,
          })
        : Promise.resolve([]),
      user
        ? isAdmin
          ? getBookings(null, true)
          : getPartnerBookings(user.id)
        : Promise.resolve([]),
    ]).then(([dests, photos, partnerStays, bookingsList]) => {
      if (!active) return;
      setDestinations(dests || []);
      setRecentPhotos(photos || []);
      setStays(partnerStays || []);
      setPartnerBookings(bookingsList || []);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const resetStayForm = () => {
    setEditingStayId(null);
    setStayForm(EMPTY_STAY);
    setStayImageFile(null);
  };

  const handleEditStay = (stay) => {
    setEditingStayId(stay.id);
    setStayForm({
      destination_id: String(stay.destination_id || ''),
      name: stay.name || '',
      property_type: stay.property_type || 'Boutique Hotel',
      address: stay.address || '',
      description: stay.description || '',
      price_per_night: stay.price_per_night || 4500,
      max_guests: stay.max_guests || 2,
      rooms_available: stay.rooms_available || 4,
      amenities: Array.isArray(stay.amenities)
        ? stay.amenities.join(', ')
        : stay.amenities || '',
      image_url: stay.image_url || '',
    });
    setStayImageFile(null);
    setTab('stays');
  };

  const handleSaveStay = async (e) => {
    e.preventDefault();
    if (!stayForm.destination_id) {
      toast('Please choose a destination for your stay.', 'error');
      return;
    }

    setSavingStay(true);
    try {
      let finalImageUrl = stayForm.image_url?.trim();
      if (stayImageFile) {
        finalImageUrl = await uploadSingleStayImage(stayImageFile, 'stays');
      }
      if (!finalImageUrl) {
        const dest = destinations.find(
          (d) => Number(d.id) === Number(stayForm.destination_id)
        );
        finalImageUrl =
          dest?.image_url ||
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900&q=80';
      }

      const amenitiesArray = String(stayForm.amenities || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        destination_id: Number(stayForm.destination_id),
        partner_id: user.id,
        partner_name: user.username || user.email || 'Hospitality Partner',
        name: stayForm.name.trim(),
        property_type: stayForm.property_type,
        address: stayForm.address.trim(),
        description: stayForm.description.trim(),
        price_per_night: Number(stayForm.price_per_night) || 4500,
        max_guests: Number(stayForm.max_guests) || 2,
        rooms_available: Number(stayForm.rooms_available) || 1,
        amenities: amenitiesArray,
        image_url: finalImageUrl,
        ...(user.role === 'admin' ? { status: 'approved' } : {}),
      };

      if (editingStayId) {
        await updateStay(editingStayId, {
          ...payload,
          ...(user.role !== 'admin' ? { status: 'pending' } : {}),
        });
        toast(
          user.role === 'admin'
            ? 'Property updated!'
            : 'Property updated & sent for admin re-verification!'
        );
      } else {
        await createStay(payload);
        toast(
          user.role === 'admin'
            ? 'Property published!'
            : 'Property listed! Pending admin verification.'
        );
      }
      resetStayForm();
      loadData();
    } catch (err) {
      toast(err.message || 'Could not save property.', 'error');
    } finally {
      setSavingStay(false);
    }
  };

  const handleConfirmDeleteStay = async () => {
    if (!deleteStayTarget) return;
    try {
      await deleteStay(deleteStayTarget.id);
      toast('Property removed from listings.', 'info');
      setDeleteStayTarget(null);
      if (editingStayId === deleteStayTarget.id) resetStayForm();
      loadData();
    } catch (err) {
      toast(err.message || 'Failed to remove property.', 'error');
    }
  };

  const handleBookingDecision = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, status);
      toast(`Reservation marked as ${status}.`);
      loadData();
    } catch (err) {
      toast(err.message || 'Failed to update reservation.', 'error');
    }
  };

  const handlePhotoSubmit = async (e) => {
    e.preventDefault();
    if (!selectedId) {
      toast('Please select a destination.', 'error');
      return;
    }
    if (!files.length) {
      toast('Please choose at least one photo to upload.', 'error');
      return;
    }

    setUploading(true);
    try {
      await uploadPartnerPhotos({
        destinationId: selectedId,
        files,
        caption,
        partnerName: effectivePartnerName,
        partnerId: user?.id || null,
      });
      toast('Photos submitted for admin moderation!');
      setFiles([]);
      setCaption('');
      loadData();
    } catch (err) {
      toast(err.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white py-14 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-3">
          <Badge tone="lightGlass" className="text-teal-300 uppercase tracking-widest">
            <Building2 className="w-3.5 h-3.5" />
            Partner Property Portal
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            List Your Stays &amp; Manage Reservations
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Publish verified hotels, homestays, and boutique resorts, track incoming bookings, and share real-time property photos.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 w-full space-y-8">
        {!canUpload ? (
          <Card className="p-10 max-w-lg mx-auto text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                Partner or Admin Account Required
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                {user
                  ? `You are signed in as a Traveler (${user.role}). Only Local Hospitality Partners or Admins can list properties and submit photos.`
                  : 'Sign in with a Local Hospitality Partner account (try the Demo Partner button on Sign In) or create one to manage stays.'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
              {!user && (
                <Link href="/login">
                  <Button variant="teal" className="w-full sm:w-auto">
                    Sign In as Partner
                  </Button>
                </Link>
              )}
              <Link href="/register">
                <Button variant="outline" className="w-full sm:w-auto">
                  Register as Local Partner
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="inline-flex flex-wrap bg-white p-1.5 rounded-2xl border border-slate-200 gap-1">
                <button
                  type="button"
                  onClick={() => setTab('stays')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                    tab === 'stays'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Hotel className="w-3.5 h-3.5" />
                  My Stays ({stays.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('bookings')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                    tab === 'bookings'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <CalendarCheck className="w-3.5 h-3.5" />
                  Stay Bookings ({partnerBookings.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('photos')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                    tab === 'photos'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  Destination Photos ({recentPhotos.length})
                </button>
              </div>
              <p className="text-xs font-semibold text-slate-500">
                Signed in as{' '}
                <span className="font-bold text-slate-900">
                  {user.username || user.email}
                </span>
              </p>
            </div>

            {/* TAB 1: MY STAYS & ADD PROPERTY */}
            {tab === 'stays' && (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <Card className="lg:col-span-2 p-7 h-fit space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                        <Plus className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-lg font-extrabold text-slate-900">
                          {editingStayId ? 'Edit Property' : 'List New Property'}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {user.role === 'admin'
                            ? 'Publishes directly to catalog'
                            : 'Submitted for admin approval'}
                        </p>
                      </div>
                    </div>
                    {editingStayId && (
                      <Button size="sm" variant="ghost" onClick={resetStayForm}>
                        Cancel
                      </Button>
                    )}
                  </div>

                  <form onSubmit={handleSaveStay} className="space-y-4">
                    <Select
                      label="Destination"
                      value={stayForm.destination_id}
                      onChange={(e) =>
                        setStayForm({ ...stayForm, destination_id: e.target.value })
                      }
                      required
                    >
                      <option value="">-- Choose Destination --</option>
                      {destinations.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.state})
                        </option>
                      ))}
                    </Select>

                    <Input
                      label="Property / Stay Name"
                      value={stayForm.name}
                      onChange={(e) =>
                        setStayForm({ ...stayForm, name: e.target.value })
                      }
                      placeholder="e.g. Himalayan Cedar Chalet"
                      required
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <Select
                        label="Property Type"
                        value={stayForm.property_type}
                        onChange={(e) =>
                          setStayForm({ ...stayForm, property_type: e.target.value })
                        }
                      >
                        {PROPERTY_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </Select>
                      <Input
                        label="Price / Night (₹)"
                        type="number"
                        min="500"
                        value={stayForm.price_per_night}
                        onChange={(e) =>
                          setStayForm({
                            ...stayForm,
                            price_per_night: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Max Guests / Room"
                        type="number"
                        min="1"
                        max="16"
                        value={stayForm.max_guests}
                        onChange={(e) =>
                          setStayForm({ ...stayForm, max_guests: e.target.value })
                        }
                        required
                      />
                      <Input
                        label="Rooms Available"
                        type="number"
                        min="1"
                        max="100"
                        value={stayForm.rooms_available}
                        onChange={(e) =>
                          setStayForm({
                            ...stayForm,
                            rooms_available: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <Input
                      label="Street Address / Landmark"
                      value={stayForm.address}
                      onChange={(e) =>
                        setStayForm({ ...stayForm, address: e.target.value })
                      }
                      placeholder="e.g. Old Manali Road, Near Manu Temple"
                      required
                    />

                    <Input
                      label="Amenities (comma separated)"
                      value={stayForm.amenities}
                      onChange={(e) =>
                        setStayForm({ ...stayForm, amenities: e.target.value })
                      }
                      placeholder="Free Wi-Fi, Mountain View, Breakfast, Parking"
                    />

                    <Textarea
                      label="Property Description"
                      rows={3}
                      value={stayForm.description}
                      onChange={(e) =>
                        setStayForm({ ...stayForm, description: e.target.value })
                      }
                      placeholder="Highlight room comfort, views, and hospitality..."
                      required
                    />

                    <Input
                      label="Property Image URL (optional if uploading file)"
                      value={stayForm.image_url}
                      onChange={(e) =>
                        setStayForm({ ...stayForm, image_url: e.target.value })
                      }
                      placeholder="https://images.unsplash.com/..."
                    />

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Or Upload Cover Image
                      </label>
                      <div className="relative border-2 border-dashed border-slate-200 hover:border-teal-500 rounded-2xl p-4 text-center bg-slate-50 transition-colors cursor-pointer">
                        <ImageIcon className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                        <p className="text-xs font-bold text-slate-700">
                          {stayImageFile ? stayImageFile.name : 'Choose cover photo'}
                        </p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            setStayImageFile(e.target.files?.[0] || null)
                          }
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="teal"
                      size="lg"
                      loading={savingStay}
                      className="w-full"
                    >
                      {editingStayId ? 'Save Property Changes' : 'Publish Stay Listing'}
                    </Button>
                  </form>
                </Card>

                <div className="lg:col-span-3 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {user.role === 'admin' ? 'All Marketplace Stays' : 'Your Listed Properties'}
                    </h2>
                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Approved stays go live to travelers
                    </span>
                  </div>

                  {stays.length === 0 ? (
                    <Card className="p-10 text-center space-y-2">
                      <Hotel className="w-10 h-10 text-slate-300 mx-auto" />
                      <h3 className="text-base font-extrabold text-slate-900">
                        No Properties Listed Yet
                      </h3>
                      <p className="text-xs text-slate-500">
                        Use the form on the left to add your first stay and start receiving traveler bookings.
                      </p>
                    </Card>
                  ) : (
                    <div className="space-y-4">
                      {stays.map((stay) => {
                        const dest =
                          stay.destinations ||
                          destinations.find(
                            (d) => Number(d.id) === Number(stay.destination_id)
                          );
                        return (
                          <Card
                            key={stay.id}
                            className="p-4 flex flex-col sm:flex-row gap-4"
                          >
                            <div className="relative w-full sm:w-40 h-36 rounded-2xl overflow-hidden shrink-0">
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
                                className="absolute top-2.5 left-2.5 uppercase text-[10px]"
                              >
                                {stay.status}
                              </Badge>
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <Badge tone="slate" className="text-[10px]">
                                      {stay.property_type}
                                    </Badge>
                                    <h3 className="text-base font-extrabold text-slate-900 mt-1">
                                      {stay.name}
                                    </h3>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className="text-base font-extrabold text-slate-900">
                                      ₹{Number(stay.price_per_night || 0).toLocaleString('en-IN')}
                                    </span>
                                    <span className="text-[11px] text-slate-500 block">
                                      / night
                                    </span>
                                  </div>
                                </div>

                                <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                                  <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                  <span className="truncate">
                                    {dest?.name || `Dest #${stay.destination_id}`} — {stay.address}
                                  </span>
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md">
                                    <Users className="w-3 h-3" /> {stay.max_guests} guests
                                  </span>
                                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md">
                                    <BedDouble className="w-3 h-3" /> {stay.rooms_available} rooms
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEditStay(stay)}
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="danger"
                                    onClick={() => setDeleteStayTarget(stay)}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: INCOMING STAY BOOKINGS */}
            {tab === 'bookings' && (
              <div className="space-y-4">
                {partnerBookings.length === 0 ? (
                  <Card className="p-12 text-center max-w-lg mx-auto">
                    <CalendarCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <h3 className="text-lg font-extrabold text-slate-900">
                      No Incoming Reservations Yet
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      When travelers book one of your stays, their reservation details appear here for instant check-in management.
                    </p>
                  </Card>
                ) : (
                  partnerBookings.map((bk) => (
                    <Card
                      key={bk.id}
                      className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-base font-extrabold text-slate-900">
                            {bk.full_name}
                          </h4>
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
                        <p className="text-xs font-bold text-blue-700">
                          {bk.stay_name || bk.stays?.name || bk.destinations?.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {bk.check_in} → {bk.check_out} • {bk.guests} guests • {bk.room_type} ({bk.meal_preference})
                        </p>
                        <p className="text-xs font-extrabold text-slate-900">
                          Total: ₹{Number(bk.total_amount || 0).toLocaleString('en-IN')} • Contact:{' '}
                          {bk.contact || '—'}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="teal"
                          onClick={() => handleBookingDecision(bk.id, 'Confirmed')}
                        >
                          <Check className="w-3.5 h-3.5" />
                          Confirm
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleBookingDecision(bk.id, 'Cancelled')}
                        >
                          <X className="w-3.5 h-3.5" />
                          Cancel
                        </Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: DESTINATION PHOTOS */}
            {tab === 'photos' && (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <Card className="lg:col-span-2 p-7 h-fit space-y-5">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">Submit Photos</h2>
                      <p className="text-xs text-slate-500">
                        Uploads go to Supabase Storage &amp; admin review
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handlePhotoSubmit} className="space-y-4">
                    <Select
                      label="Target Destination"
                      value={selectedId}
                      onChange={(e) => setSelectedId(e.target.value)}
                      required
                    >
                      <option value="">-- Choose a Destination --</option>
                      {destinations.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.state})
                        </option>
                      ))}
                    </Select>

                    <Input
                      label="Partner / Property Name"
                      value={effectivePartnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder="e.g. Himalayan Cedar Lodge"
                      required
                    />

                    <Input
                      label="Photo Caption"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Short description of the view or room"
                    />

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Select Images
                      </label>
                      <div className="relative border-2 border-dashed border-slate-200 hover:border-teal-500 rounded-2xl p-6 text-center bg-slate-50 transition-colors cursor-pointer">
                        <ImageIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                        <p className="text-xs font-bold text-slate-700">
                          Click or drag image files here
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">PNG, JPG, WEBP</p>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => setFiles(Array.from(e.target.files || []))}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                      </div>
                      {files.length > 0 && (
                        <p className="text-xs font-bold text-teal-600">
                          {files.length} file(s) ready to upload
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      variant="teal"
                      size="lg"
                      loading={uploading}
                      className="w-full"
                    >
                      Submit for Approval
                    </Button>
                  </form>
                </Card>

                <div className="lg:col-span-3 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Recent Partner Submissions
                    </h2>
                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Admins moderate pending uploads
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {recentPhotos.map((photo) => {
                      const dest = destinations.find(
                        (d) => Number(d.id) === Number(photo.destination_id)
                      );
                      return (
                        <Card key={photo.id} className="overflow-hidden">
                          <div className="relative h-40">
                            <img
                              src={photo.image_url}
                              alt={photo.caption || 'Submission'}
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
                          <div className="p-4">
                            <p className="text-xs font-extrabold text-slate-900">
                              {photo.partner_name}
                            </p>
                            <p className="text-[11px] font-semibold text-blue-600">
                              {dest?.name || `Destination #${photo.destination_id}`}
                            </p>
                            {photo.caption && (
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                {photo.caption}
                              </p>
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Stay Modal */}
      <Modal
        open={Boolean(deleteStayTarget)}
        onClose={() => setDeleteStayTarget(null)}
        title="Remove Property Listing?"
        subtitle={deleteStayTarget?.name}
      >
        <p className="text-sm text-slate-600 mb-6">
          This will permanently remove{' '}
          <span className="font-bold">{deleteStayTarget?.name}</span> from your stays catalog.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteStayTarget(null)}>
            Cancel
          </Button>
          <Button variant="dangerSolid" onClick={handleConfirmDeleteStay}>
            Delete Property
          </Button>
        </div>
      </Modal>
    </div>
  );
}
