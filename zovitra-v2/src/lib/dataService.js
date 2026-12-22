import { supabase, isSupabaseConfigured } from './supabase/client';
import {
  SEED_DESTINATIONS,
  SEED_STAYS,
  SEED_PARTNER_PHOTOS,
  DEMO_ACCOUNTS,
} from './seedData';

const KEYS = {
  SESSION: 'zovitra_v2_session',
  USERS: 'zovitra_v2_users',
  DESTINATIONS: 'zovitra_v2_destinations',
  STAYS: 'zovitra_v2_stays',
  PHOTOS: 'zovitra_v2_partner_photos',
  BOOKINGS: 'zovitra_v2_bookings',
  WISHLIST: 'zovitra_v2_wishlist',
};

function readLocal(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in demo mode
  }
}

function ensureLocalInitialized() {
  if (typeof window === 'undefined') return;
  if (!window.localStorage.getItem(KEYS.DESTINATIONS)) {
    writeLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
  }
  if (!window.localStorage.getItem(KEYS.STAYS)) {
    writeLocal(KEYS.STAYS, SEED_STAYS);
  }
  if (!window.localStorage.getItem(KEYS.PHOTOS)) {
    writeLocal(KEYS.PHOTOS, SEED_PARTNER_PHOTOS);
  }
  if (!window.localStorage.getItem(KEYS.USERS)) {
    writeLocal(KEYS.USERS, DEMO_ACCOUNTS);
  }
  if (!window.localStorage.getItem(KEYS.BOOKINGS)) {
    writeLocal(KEYS.BOOKINGS, []);
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// AUTHENTICATION & PROFILES
// ============================================================================

export async function getCurrentUser() {
  if (isSupabaseConfigured) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return {
      id: user.id,
      email: user.email,
      username: profile?.username || user.user_metadata?.username || user.email.split('@')[0],
      role: profile?.role || 'user',
    };
  }

  ensureLocalInitialized();
  return readLocal(KEYS.SESSION, null);
}

export async function loginAccount({ email, password }) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return await getCurrentUser();
  }

  ensureLocalInitialized();
  const users = readLocal(KEYS.USERS, DEMO_ACCOUNTS);
  const found = users.find(
    (u) =>
      (u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === email.toLowerCase()) &&
      u.password === password
  );
  if (!found) {
    throw new Error('Invalid email/username or password.');
  }
  const sessionUser = { id: found.id, username: found.username, email: found.email, role: found.role };
  writeLocal(KEYS.SESSION, sessionUser);
  return sessionUser;
}

export async function registerAccount({ username, email, password, role = 'user' }) {
  const safeRole = role === 'partner' ? 'partner' : 'user';
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, role: safeRole },
        emailRedirectTo:
          typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
      },
    });
    if (error) throw new Error(error.message);
    return data;
  }

  ensureLocalInitialized();
  const users = readLocal(KEYS.USERS, DEMO_ACCOUNTS);
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase())) {
    throw new Error('An account with this email or username already exists.');
  }
  const newUser = {
    id: `user-${Date.now()}`,
    username,
    email,
    password,
    role: safeRole,
  };
  writeLocal(KEYS.USERS, [...users, newUser]);
  return newUser;
}

export async function logoutAccount() {
  if (isSupabaseConfigured) {
    await supabase.auth.signOut();
    return;
  }
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(KEYS.SESSION);
  }
}

export async function requestPasswordReset(email) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) throw new Error(error.message);
    return { message: 'Password reset instructions sent to your email.' };
  }
  ensureLocalInitialized();
  const users = readLocal(KEYS.USERS, DEMO_ACCOUNTS);
  const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!exists) {
    throw new Error('No registered account found with that email.');
  }
  return { message: 'Demo mode: password reset link generated for your account.' };
}

// ============================================================================
// DESTINATIONS (PUBLIC + ADMIN CRUD)
// ============================================================================

export async function getDestinations() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('destinations')
        .select('*')
        .order('id', { ascending: true });
      if (!error && data?.length) return data;
      if (error) console.warn('Supabase destinations fallback:', error.message);
    } catch (err) {
      console.warn('Supabase destinations fallback:', err.message);
    }
    return SEED_DESTINATIONS;
  }

  ensureLocalInitialized();
  return readLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
}

export async function getDestinationById(id) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('destinations')
        .select('*')
        .eq('id', Number(id))
        .single();
      if (!error && data) return data;
    } catch {
      // fallback below
    }
    return SEED_DESTINATIONS.find((d) => String(d.id) === String(id)) || null;
  }

  ensureLocalInitialized();
  const list = readLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
  return list.find((d) => String(d.id) === String(id)) || null;
}

export async function createDestination(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('destinations')
      .insert([payload])
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  ensureLocalInitialized();
  const list = readLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
  const created = { ...payload, id: Date.now(), rating: Number(payload.rating) || 4.8, price_per_night: Number(payload.price_per_night) || 4999 };
  writeLocal(KEYS.DESTINATIONS, [...list, created]);
  return created;
}

export async function updateDestination(id, updates) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('destinations')
      .update(updates)
      .eq('id', Number(id))
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  ensureLocalInitialized();
  const list = readLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
  const updatedList = list.map((d) => (String(d.id) === String(id) ? { ...d, ...updates } : d));
  writeLocal(KEYS.DESTINATIONS, updatedList);
  return updatedList.find((d) => String(d.id) === String(id));
}

export async function deleteDestination(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('destinations').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    return true;
  }

  ensureLocalInitialized();
  const list = readLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
  writeLocal(
    KEYS.DESTINATIONS,
    list.filter((d) => String(d.id) !== String(id))
  );
  return true;
}

// ============================================================================
// STAYS / PROPERTIES MARKETPLACE (PUBLIC + PARTNER SELF-SERVICE + ADMIN MODERATION)
// ============================================================================

export async function getStays({ destinationId = null, partnerId = null, includeAll = false } = {}) {
  if (isSupabaseConfigured) {
    try {
      let query = supabase
        .from('stays')
        .select('*, destinations(name, state)')
        .order('id', { ascending: true });
      if (destinationId) query = query.eq('destination_id', Number(destinationId));
      if (partnerId) query = query.eq('partner_id', partnerId);
      if (!includeAll && !partnerId) query = query.eq('status', 'approved');
      const { data, error } = await query;
      if (!error && data) {
        if (data.length > 0 || partnerId || includeAll) return data;
      }
      if (error) console.warn('Supabase stays fallback:', error.message);
    } catch (err) {
      console.warn('Supabase stays fallback:', err.message);
    }
    let fallback = SEED_STAYS;
    if (destinationId) fallback = fallback.filter((s) => String(s.destination_id) === String(destinationId));
    if (partnerId) fallback = fallback.filter((s) => s.partner_id === partnerId);
    if (!includeAll && !partnerId) fallback = fallback.filter((s) => s.status === 'approved');
    return fallback;
  }

  ensureLocalInitialized();
  const dests = readLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
  let stays = readLocal(KEYS.STAYS, SEED_STAYS);
  if (destinationId) stays = stays.filter((s) => String(s.destination_id) === String(destinationId));
  if (partnerId) stays = stays.filter((s) => s.partner_id === partnerId);
  if (!includeAll && !partnerId) stays = stays.filter((s) => s.status === 'approved');
  return stays.map((s) => ({
    ...s,
    destinations: dests.find((d) => String(d.id) === String(s.destination_id)) || null,
  }));
}

export async function uploadSingleStayImage(file, folder = 'stays') {
  if (isSupabaseConfigured) {
    const path = `${folder}/${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
    const { error } = await supabase.storage.from('partner-uploads').upload(path, file);
    if (error) throw new Error(error.message);
    const { data: pub } = supabase.storage.from('partner-uploads').getPublicUrl(path);
    return pub.publicUrl;
  }
  return await fileToDataUrl(file);
}

export async function createStay(payload) {
  const cleanPayload = {
    destination_id: Number(payload.destination_id),
    partner_id: payload.partner_id || null,
    partner_name: payload.partner_name || 'Local Partner',
    name: payload.name,
    property_type: payload.property_type || 'Boutique Resort',
    address: payload.address || '',
    description: payload.description || '',
    price_per_night: Number(payload.price_per_night) || 4999,
    max_guests: Number(payload.max_guests) || 4,
    rooms_available: Number(payload.rooms_available) || 5,
    amenities: Array.isArray(payload.amenities) ? payload.amenities : ['Free WiFi', 'Breakfast'],
    image_url: payload.image_url,
    rating: Number(payload.rating) || 4.8,
    status: payload.status || 'pending',
  };

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('stays')
      .insert([cleanPayload])
      .select('*, destinations(name, state)')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  ensureLocalInitialized();
  const list = readLocal(KEYS.STAYS, SEED_STAYS);
  const created = { ...cleanPayload, id: Date.now(), created_at: new Date().toISOString() };
  writeLocal(KEYS.STAYS, [created, ...list]);
  return created;
}

export async function updateStay(id, updates) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('stays')
      .update(updates)
      .eq('id', Number(id))
      .select('*, destinations(name, state)')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  ensureLocalInitialized();
  const list = readLocal(KEYS.STAYS, SEED_STAYS);
  const next = list.map((s) => (String(s.id) === String(id) ? { ...s, ...updates } : s));
  writeLocal(KEYS.STAYS, next);
  return next.find((s) => String(s.id) === String(id));
}

export async function moderateStay(id, status) {
  return updateStay(id, { status });
}

export async function deleteStay(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('stays').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    return true;
  }

  ensureLocalInitialized();
  const list = readLocal(KEYS.STAYS, SEED_STAYS);
  writeLocal(
    KEYS.STAYS,
    list.filter((s) => String(s.id) !== String(id))
  );
  return true;
}

// ============================================================================
// PARTNER PHOTOS (UPLOAD TO SUPABASE STORAGE + ADMIN MODERATION)
// ============================================================================

export async function getPartnerPhotos(destinationId = null, includeAll = false) {
  if (isSupabaseConfigured) {
    try {
      let query = supabase.from('partner_photos').select('*').order('created_at', { ascending: false });
      if (destinationId) query = query.eq('destination_id', Number(destinationId));
      if (!includeAll) query = query.eq('status', 'approved');
      const { data, error } = await query;
      if (!error) return data || [];
      console.warn('Supabase partner_photos fallback:', error.message);
    } catch (err) {
      console.warn('Supabase partner_photos fallback:', err.message);
    }
    let fallback = SEED_PARTNER_PHOTOS;
    if (destinationId) fallback = fallback.filter((p) => String(p.destination_id) === String(destinationId));
    if (!includeAll) fallback = fallback.filter((p) => p.status === 'approved');
    return fallback;
  }

  ensureLocalInitialized();
  let photos = readLocal(KEYS.PHOTOS, SEED_PARTNER_PHOTOS);
  if (destinationId) photos = photos.filter((p) => String(p.destination_id) === String(destinationId));
  if (!includeAll) photos = photos.filter((p) => p.status === 'approved');
  return photos;
}

export async function uploadPartnerPhotos({ destinationId, files, caption = '', partnerName = 'Local Partner', partnerId = null }) {
  if (isSupabaseConfigured) {
    const uploaded = [];
    for (const file of files) {
      const path = `${destinationId}/${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
      const { error: uploadError } = await supabase.storage
        .from('partner-uploads')
        .upload(path, file);
      if (uploadError) throw new Error(uploadError.message);

      const { data: pub } = supabase.storage.from('partner-uploads').getPublicUrl(path);

      const { data: row, error: dbErr } = await supabase
        .from('partner_photos')
        .insert([{
          destination_id: Number(destinationId),
          partner_id: partnerId,
          partner_name: partnerName,
          image_url: pub.publicUrl,
          caption,
          status: 'pending',
        }])
        .select()
        .single();
      if (dbErr) throw new Error(dbErr.message);
      uploaded.push(row);
    }
    return uploaded;
  }

  ensureLocalInitialized();
  const photos = readLocal(KEYS.PHOTOS, SEED_PARTNER_PHOTOS);
  const newRows = [];
  for (const file of files) {
    const dataUrl = await fileToDataUrl(file);
    newRows.push({
      id: Date.now() + Math.floor(Math.random() * 1000),
      destination_id: Number(destinationId),
      partner_id: partnerId,
      partner_name: partnerName,
      image_url: dataUrl,
      caption,
      status: 'pending',
      created_at: new Date().toISOString(),
    });
  }
  writeLocal(KEYS.PHOTOS, [...newRows, ...photos]);
  return newRows;
}

export async function moderatePartnerPhoto(photoId, status) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('partner_photos')
      .update({ status })
      .eq('id', Number(photoId))
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  ensureLocalInitialized();
  const photos = readLocal(KEYS.PHOTOS, SEED_PARTNER_PHOTOS);
  const next = photos.map((p) => (String(p.id) === String(photoId) ? { ...p, status } : p));
  writeLocal(KEYS.PHOTOS, next);
  return next.find((p) => String(p.id) === String(photoId));
}

// ============================================================================
// BOOKINGS
// ============================================================================

export async function createBooking(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('bookings')
      .insert([payload])
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  ensureLocalInitialized();
  const bookings = readLocal(KEYS.BOOKINGS, []);
  const created = {
    ...payload,
    id: Date.now(),
    status: 'Confirmed',
    created_at: new Date().toISOString(),
  };
  writeLocal(KEYS.BOOKINGS, [created, ...bookings]);
  return created;
}

export async function getBookings(userId = null, isAdmin = false) {
  if (isSupabaseConfigured) {
    if (!userId && !isAdmin) return [];
    try {
      let query = supabase
        .from('bookings')
        .select('*, destinations(name, state, image_url), stays(name, property_type, address)')
        .order('created_at', { ascending: false });
      if (userId && !isAdmin) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (!error) return data || [];
      console.warn('Supabase bookings fallback:', error.message);
    } catch (err) {
      console.warn('Supabase bookings fallback:', err.message);
    }
    return [];
  }

  ensureLocalInitialized();
  const bookings = readLocal(KEYS.BOOKINGS, []);
  const destinations = readLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
  const stays = readLocal(KEYS.STAYS, SEED_STAYS);
  const filtered = userId && !isAdmin ? bookings.filter((b) => b.user_id === userId) : bookings;
  return filtered.map((b) => ({
    ...b,
    destinations: destinations.find((d) => String(d.id) === String(b.destination_id)) || null,
    stays: stays.find((s) => String(s.id) === String(b.stay_id)) || null,
  }));
}

export async function getPartnerBookings(partnerId) {
  if (!partnerId) return [];
  if (isSupabaseConfigured) {
    try {
      const myStays = await getStays({ partnerId, includeAll: true });
      const stayIds = myStays.map((s) => Number(s.id));
      if (!stayIds.length) return [];
      const { data, error } = await supabase
        .from('bookings')
        .select('*, destinations(name, state), stays(name, property_type, address)')
        .in('stay_id', stayIds)
        .order('created_at', { ascending: false });
      if (!error) return data || [];
    } catch (err) {
      console.warn('Supabase partner bookings fallback:', err.message);
    }
    return [];
  }

  ensureLocalInitialized();
  const stays = readLocal(KEYS.STAYS, SEED_STAYS).filter((s) => s.partner_id === partnerId);
  const stayIds = new Set(stays.map((s) => String(s.id)));
  const dests = readLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
  const bookings = readLocal(KEYS.BOOKINGS, []).filter((b) => stayIds.has(String(b.stay_id)));
  return bookings.map((b) => ({
    ...b,
    destinations: dests.find((d) => String(d.id) === String(b.destination_id)) || null,
    stays: stays.find((s) => String(s.id) === String(b.stay_id)) || null,
  }));
}

export async function updateBookingStatus(bookingId, status) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', Number(bookingId))
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  ensureLocalInitialized();
  const bookings = readLocal(KEYS.BOOKINGS, []);
  const next = bookings.map((b) => (String(b.id) === String(bookingId) ? { ...b, status } : b));
  writeLocal(KEYS.BOOKINGS, next);
  return next.find((b) => String(b.id) === String(bookingId));
}

// ============================================================================
// WISHLISTS & ADMIN ANALYTICS
// ============================================================================

export async function getWishlistIds(userId = null) {
  if (isSupabaseConfigured && userId) {
    const { data, error } = await supabase
      .from('wishlists')
      .select('destination_id')
      .eq('user_id', userId);
    if (!error && data) return data.map((row) => Number(row.destination_id));
  }
  return readLocal(KEYS.WISHLIST, []);
}

export async function toggleWishlistId(destinationId, userId = null) {
  const numId = Number(destinationId);
  if (isSupabaseConfigured && userId) {
    const current = await getWishlistIds(userId);
    if (current.includes(numId)) {
      await supabase
        .from('wishlists')
        .delete()
        .eq('user_id', userId)
        .eq('destination_id', numId);
      return current.filter((id) => id !== numId);
    } else {
      await supabase
        .from('wishlists')
        .insert([{ user_id: userId, destination_id: numId }]);
      return [...current, numId];
    }
  }

  const current = readLocal(KEYS.WISHLIST, []);
  const next = current.includes(numId)
    ? current.filter((id) => id !== numId)
    : [...current, numId];
  writeLocal(KEYS.WISHLIST, next);
  return next;
}

export async function getAdminStats() {
  if (isSupabaseConfigured) {
    try {
      const [users, destinations, stays, pendingStays, bookings, pendingPhotos] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('destinations').select('id', { count: 'exact', head: true }),
        supabase.from('stays').select('id', { count: 'exact', head: true }),
        supabase.from('stays').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('bookings').select('id', { count: 'exact', head: true }),
        supabase.from('partner_photos').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ]);
      return {
        totalUsers: users.count || 0,
        totalDestinations: destinations.count || 0,
        totalStays: stays.count || 0,
        pendingStays: pendingStays.count || 0,
        totalBookings: bookings.count || 0,
        pendingPhotos: pendingPhotos.count || 0,
      };
    } catch (err) {
      console.warn('Supabase admin stats fallback:', err.message);
    }
  }

  ensureLocalInitialized();
  const users = readLocal(KEYS.USERS, DEMO_ACCOUNTS);
  const destinations = readLocal(KEYS.DESTINATIONS, SEED_DESTINATIONS);
  const stays = readLocal(KEYS.STAYS, SEED_STAYS);
  const bookings = readLocal(KEYS.BOOKINGS, []);
  const photos = readLocal(KEYS.PHOTOS, SEED_PARTNER_PHOTOS);
  return {
    totalUsers: users.length,
    totalDestinations: destinations.length,
    totalStays: stays.length,
    pendingStays: stays.filter((s) => s.status === 'pending').length,
    totalBookings: bookings.length,
    pendingPhotos: photos.filter((p) => p.status === 'pending').length,
  };
}
