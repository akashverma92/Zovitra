'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Building2, UploadCloud, Image as ImageIcon, Clock, ShieldAlert } from 'lucide-react';
import { Button, Card, Input, Select, Badge, useToast } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import {
  getDestinations,
  getPartnerPhotos,
  uploadPartnerPhotos,
} from '@/lib/dataService';

export default function PartnerUploadPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [destinations, setDestinations] = useState([]);
  const [recentPhotos, setRecentPhotos] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [partnerName, setPartnerName] = useState(null);
  const [caption, setCaption] = useState('');
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const effectivePartnerName = partnerName ?? user?.username ?? '';
  const canUpload = Boolean(user && (user.role === 'partner' || user.role === 'admin'));

  const loadData = useCallback(async () => {
    const [dests, photos] = await Promise.all([
      getDestinations(),
      getPartnerPhotos(null, true),
    ]);
    setDestinations(dests || []);
    setRecentPhotos(photos || []);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      getDestinations(),
      getPartnerPhotos(null, true),
    ]).then(([dests, photos]) => {
      if (!active) return;
      setDestinations(dests || []);
      setRecentPhotos(photos || []);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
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
            Partner Portal
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Upload Live Stays & Property Photos
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Showcase real-time views of your property. Approved photos appear directly on public destination pages.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 w-full grid grid-cols-1 lg:grid-cols-5 gap-8">
        <Card className="lg:col-span-2 p-7 h-fit space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Submit Photos</h2>
              <p className="text-xs text-slate-500">Uploads go to Supabase Storage & admin review</p>
            </div>
          </div>

          {!canUpload ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-slate-900">
                  Partner or Admin Account Required
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {user
                    ? `You are signed in as a Traveler (${user.role}). Only Local Hospitality Partners or Admins can submit property photos.`
                    : 'Sign in with a Local Hospitality Partner account or create one to upload property photos.'}
                </p>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                {!user && (
                  <Link href="/login">
                    <Button variant="teal" className="w-full">Sign In as Partner</Button>
                  </Link>
                )}
                <Link href="/register">
                  <Button variant="outline" className="w-full">Register as Local Partner</Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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

            <Button type="submit" variant="teal" size="lg" loading={uploading} className="w-full">
              Submit for Approval
            </Button>
          </form>
          )}
        </Card>

        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">Recent Partner Submissions</h2>
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Admins moderate pending uploads
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recentPhotos.map((photo) => {
              const dest = destinations.find((d) => Number(d.id) === Number(photo.destination_id));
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
                    <p className="text-xs font-extrabold text-slate-900">{photo.partner_name}</p>
                    <p className="text-[11px] font-semibold text-blue-600">
                      {dest?.name || `Destination #${photo.destination_id}`}
                    </p>
                    {photo.caption && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{photo.caption}</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
