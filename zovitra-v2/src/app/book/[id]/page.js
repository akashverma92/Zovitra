'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  Hotel,
  User,
  Phone,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { Button, Card, Input, Select, Badge, useToast } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { getDestinationById, getStays, createBooking } from '@/lib/dataService';

const ROOM_MULTIPLIER = {
  'AC Deluxe': 1,
  'Luxury Suite': 1.45,
  'Duplex Villa': 1.85,
};

function BookingContent() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const initialNights = Math.max(1, Number(searchParams.get('nights')) || 2);
  const initialStayParam = searchParams.get('stay');

  const [destination, setDestination] = useState(null);
  const [stays, setStays] = useState([]);
  const [selectedStayId, setSelectedStayId] = useState(initialStayParam || '');
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    full_name: null,
    guests: 2,
    check_in: '',
    check_out: '',
    contact: '',
    room_type: 'AC Deluxe',
    meal_preference: 'With Food',
    payment_method: 'UPI',
  });

  useEffect(() => {
    let active = true;
    Promise.all([getDestinationById(id), getStays({ destinationId: id })]).then(
      ([dest, stayList]) => {
        if (!active) return;
        setDestination(dest);
        const list = stayList || [];
        setStays(list);
        if (list.length > 0) {
          const matched = list.find((s) => String(s.id) === String(initialStayParam));
          setSelectedStayId(String(matched ? matched.id : list[0].id));
        }
        const todayStr = new Date().toISOString().split('T')[0];
        const outStr = new Date(Date.now() + initialNights * 86400000)
          .toISOString()
          .split('T')[0];
        setFormData((prev) => ({
          ...prev,
          check_in: prev.check_in || todayStr,
          check_out: prev.check_out || outStr,
        }));
      }
    );
    return () => {
      active = false;
    };
  }, [id, initialNights, initialStayParam]);

  const effectiveFullName = formData.full_name ?? user?.username ?? '';
  const selectedStay =
    stays.find((s) => String(s.id) === String(selectedStayId)) || stays[0] || null;

  const nightsCount = Math.max(
    1,
    Math.round(
      (new Date(formData.check_out) - new Date(formData.check_in)) / 86400000
    ) || initialNights
  );

  const baseRate = Number(selectedStay?.price_per_night || destination?.price_per_night || 4999);
  const mealAdd = formData.meal_preference === 'With Food' ? 650 : 0;
  const totalAmount = Math.round(
    (baseRate * (ROOM_MULTIPLIER[formData.room_type] || 1) + mealAdd) * nightsCount
  );

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await createBooking({
        user_id: user?.id || null,
        destination_id: Number(id),
        stay_id: selectedStay ? Number(selectedStay.id) : null,
        stay_name: selectedStay ? selectedStay.name : null,
        full_name: effectiveFullName,
        guests: Number(formData.guests),
        check_in: formData.check_in,
        check_out: formData.check_out,
        contact: formData.contact,
        room_type: formData.room_type,
        meal_preference: formData.meal_preference,
        payment_method: formData.payment_method,
        total_amount: totalAmount,
      });
      toast('Hotel reservation confirmed!');
      router.push('/my-trips');
    } catch (err) {
      toast(err.message || 'Could not complete reservation.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="bg-white border-b border-slate-200 py-3.5 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            href={`/destinations/${id}`}
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 font-semibold text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Destination
          </Link>
          <Badge tone="blue">Step {step} of 2</Badge>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <Card className="lg:col-span-2 p-7 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Hotel className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-slate-900">
                  {step === 1 ? 'Guest & Stay Details' : 'Confirm Payment Method'}
                </h1>
                <p className="text-xs text-slate-500">
                  {destination ? `${destination.name} (${destination.state})` : 'Loading destination...'}
                </p>
              </div>
            </div>

            {step === 1 ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(2);
                }}
                className="space-y-4"
              >
                {stays.length > 0 && (
                  <Select
                    label="Selected Hotel / Property"
                    value={selectedStayId}
                    onChange={(e) => setSelectedStayId(e.target.value)}
                    required
                  >
                    {stays.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} ({st.property_type}) — ₹
                        {Number(st.price_per_night || 0).toLocaleString('en-IN')}/night
                      </option>
                    ))}
                  </Select>
                )}

                <Input
                  label="Full Name"
                  name="full_name"
                  icon={User}
                  placeholder="Enter primary guest name"
                  value={effectiveFullName}
                  onChange={handleChange}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Number of Guests"
                    name="guests"
                    type="number"
                    min="1"
                    max="12"
                    value={formData.guests}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Contact Phone"
                    name="contact"
                    icon={Phone}
                    placeholder="+91 9876543210"
                    value={formData.contact}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Check-in Date"
                    name="check_in"
                    type="date"
                    value={formData.check_in}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Check-out Date"
                    name="check_out"
                    type="date"
                    min={formData.check_in}
                    value={formData.check_out}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Room Category"
                    name="room_type"
                    value={formData.room_type}
                    onChange={handleChange}
                  >
                    <option value="AC Deluxe">AC Deluxe Room (1x)</option>
                    <option value="Luxury Suite">Luxury Suite (1.45x)</option>
                    <option value="Duplex Villa">Duplex Family Villa (1.85x)</option>
                  </Select>

                  <Select
                    label="Meal Plan"
                    name="meal_preference"
                    value={formData.meal_preference}
                    onChange={handleChange}
                  >
                    <option value="With Food">Breakfast & Dinner (+₹650/night)</option>
                    <option value="Without Food">Room Only</option>
                  </Select>
                </div>

                <div className="pt-2">
                  <Button type="submit" size="lg" className="w-full">
                    Continue to Payment
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <Select
                  label="Select Payment Gateway"
                  name="payment_method"
                  value={formData.payment_method}
                  onChange={handleChange}
                >
                  <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                  <option value="Credit / Debit Card">Credit / Debit Card</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Pay at Hotel">Pay at Property Check-in</option>
                </Select>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                  <p className="font-bold text-slate-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Booking Review
                  </p>
                  <p>Guest: <span className="font-bold text-slate-900">{effectiveFullName}</span> ({formData.guests} guests)</p>
                  {selectedStay && (
                    <p>Property: <span className="font-bold text-slate-900">{selectedStay.name}</span> ({selectedStay.property_type})</p>
                  )}
                  <p>Dates: <span className="font-bold text-slate-900">{formData.check_in}</span> to <span className="font-bold text-slate-900">{formData.check_out}</span> ({nightsCount} nights)</p>
                  <p>Room: <span className="font-bold text-slate-900">{formData.room_type}</span> • {formData.meal_preference}</p>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" size="lg" onClick={() => setStep(1)} className="flex-1">
                    Back
                  </Button>
                  <Button
                    variant="teal"
                    size="lg"
                    loading={submitting}
                    onClick={handleConfirm}
                    className="flex-[2]"
                  >
                    <CreditCard className="w-4 h-4" />
                    Confirm & Pay ₹{totalAmount.toLocaleString('en-IN')}
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Price Breakdown Sidebar */}
          <aside>
            <Card className="p-6 sticky top-24 space-y-4">
              {(selectedStay || destination) && (
                <div className="space-y-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedStay?.image_url || destination?.image_url}
                      alt={selectedStay?.name || destination?.name}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1">
                        {selectedStay?.name || destination?.name}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-blue-600 shrink-0" />
                        <span className="truncate">
                          {destination?.name}, {destination?.state}
                        </span>
                      </p>
                      {selectedStay?.property_type && (
                        <Badge tone="blue" className="mt-1.5">
                          {selectedStay.property_type}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {selectedStay?.address && (
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {selectedStay.address}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Room Rate ({nightsCount} nights)</span>
                  <span className="font-semibold text-slate-900">
                    ₹{Math.round(baseRate * (ROOM_MULTIPLIER[formData.room_type] || 1) * nightsCount).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Meal Plan</span>
                  <span className="font-semibold text-slate-900">
                    ₹{(mealAdd * nightsCount).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Taxes & Service Fees</span>
                  <span className="font-semibold text-emerald-600">Included</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between text-base font-extrabold text-slate-900">
                  <span>Total Payable</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="pt-2 text-xs text-emerald-700 bg-emerald-50 p-3 rounded-xl flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Instant booking confirmation
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function BookDestinationPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading booking form...</div>}>
      <BookingContent />
    </Suspense>
  );
}
