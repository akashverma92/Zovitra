import React from 'react';
import { Compass, Sparkles, Target, User, MapPin, Phone, Mail } from 'lucide-react';
import { Card, Badge } from '@/components/ui';

export default function AboutPage() {
  return (
    <div className="flex flex-col flex-1">
      <section className="relative w-full h-[42vh] min-h-[320px] flex items-center justify-center text-center">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1600&q=80"
            alt="Kerala Backwaters"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-white space-y-3">
          <Badge tone="lightGlass" className="uppercase tracking-widest">
            <Compass className="w-3.5 h-3.5" />
            Empowering Travelers
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">About Zovitra</h1>
          <p className="text-slate-200 text-base sm:text-lg">
            Your gateway to discovering India&apos;s hidden treasures and verified local stays.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="p-8 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">Who We Are</h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Zovitra is a modern travel platform designed to showcase the cultural richness and
              scenic beauty of India—connecting curious travelers directly with verified stays and
              authentic local hospitality partners.
            </p>
          </Card>

          <Card className="p-8 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">Our Mission</h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              We empower regional tourism and independent properties by giving them real-time
              visibility alongside iconic Indian heritage circuits, backed by seamless cloud booking.
            </p>
          </Card>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 sm:p-10 rounded-3xl shadow-xl space-y-6">
          <h2 className="text-2xl font-extrabold">Contact Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-5 border-t border-slate-700">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Founder</span>
              <p className="font-semibold text-sm flex items-center gap-2 text-cyan-300 mt-1">
                <User className="w-4 h-4" /> Akash Verma
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Address</span>
              <p className="font-semibold text-sm flex items-center gap-2 text-slate-200 mt-1">
                <MapPin className="w-4 h-4 text-blue-400" /> Wanderlust City, India
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Phone</span>
              <p className="font-semibold text-sm flex items-center gap-2 text-slate-200 mt-1">
                <Phone className="w-4 h-4 text-emerald-400" /> +91 9876543210
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Email</span>
              <p className="font-semibold text-sm flex items-center gap-2 text-slate-200 mt-1">
                <Mail className="w-4 h-4 text-purple-400" /> akash.verma@zovitra.com
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
