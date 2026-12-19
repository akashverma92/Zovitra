export const SEED_DESTINATIONS = [
  {
    id: 1,
    name: 'Goa Coastline & Palolem Beach',
    state: 'Goa',
    location: 'South Goa',
    category: 'Beach',
    description:
      'Sun-kissed palm beaches, vibrant nightlife, Portuguese heritage architecture, and coastal seafood shacks along Palolem and Anjuna.',
    best_time_to_visit: 'November to February',
    activities: 'Scuba Diving, Parasailing, Sunset Cruises, Heritage Walks',
    image_url:
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
    rating: 4.9,
    price_per_night: 4999,
  },
  {
    id: 2,
    name: 'Manali Alpine Valley',
    state: 'Himachal Pradesh',
    location: 'Kullu District',
    category: 'Mountain',
    description:
      'Breathtaking views of snow-capped Solang Valley, Rohtang Pass, pine forests, and tranquil Himalayan monasteries.',
    best_time_to_visit: 'October to June',
    activities: 'Paragliding, River Rafting, Trekking, Old Manali Cafes',
    image_url:
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
    rating: 4.8,
    price_per_night: 5499,
  },
  {
    id: 3,
    name: 'Jaipur Pink City & Amer Fort',
    state: 'Rajasthan',
    location: 'Jaipur',
    category: 'Historical',
    description:
      'Majestic Amer Fort, Hawa Mahal, City Palace, and bustling heritage bazaars filled with royal handicrafts and Rajasthani cuisine.',
    best_time_to_visit: 'October to March',
    activities: 'Palace Tours, Heritage Walks, Block Printing, Cultural Dining',
    image_url:
      'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
    rating: 4.9,
    price_per_night: 5999,
  },
  {
    id: 4,
    name: 'Munnar & Alleppey Backwaters',
    state: 'Kerala',
    location: 'Idukki & Alleppey',
    category: 'Backwaters',
    description:
      'Sprawling emerald tea plantations, mist-covered Nilgiri valleys, serene backwater houseboats, and aromatic spice trails.',
    best_time_to_visit: 'September to March',
    activities: 'Tea Plantation Walks, Houseboat Cruises, Wildlife Spotting',
    image_url:
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
    rating: 4.9,
    price_per_night: 6499,
  },
  {
    id: 5,
    name: 'Kaziranga Wildlife Sanctuary',
    state: 'Assam',
    location: 'Golaghat & Nagaon',
    category: 'Wildlife',
    description:
      'UNESCO World Heritage wilderness home to the Great Indian One-Horned Rhinoceros and lush Brahmaputra floodplains.',
    best_time_to_visit: 'November to April',
    activities: 'Jeep Safari, Elephant Safari, Bird Watching, Tea Estate Tours',
    image_url:
      'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=80',
    rating: 4.7,
    price_per_night: 6299,
  },
  {
    id: 6,
    name: 'Varanasi Sacred Ghats',
    state: 'Uttar Pradesh',
    location: 'Varanasi',
    category: 'Religious',
    description:
      "One of the world's oldest living cities, celebrated for sunrise Ganges boat rides, evening Ganga Aarti, and ancient temples.",
    best_time_to_visit: 'October to March',
    activities: 'Sunrise Boat Ride, Ganga Aarti, Temple Walks, Silk Weaving',
    image_url:
      'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
    rating: 4.9,
    price_per_night: 3999,
  },
];

export const SEED_PARTNER_PHOTOS = [
  {
    id: 101,
    destination_id: 1,
    partner_name: 'Palolem Cove Resort',
    image_url:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    caption: 'Golden hour sunset view from South Goa shorefront villas',
    status: 'approved',
    created_at: new Date().toISOString(),
  },
  {
    id: 102,
    destination_id: 2,
    partner_name: 'Himalayan Cedar Lodge',
    image_url:
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80',
    caption: 'Fresh winter snowfall view above Old Manali pine ridges',
    status: 'approved',
    created_at: new Date().toISOString(),
  },
  {
    id: 103,
    destination_id: 3,
    partner_name: 'Rajputana Heritage Haveli',
    image_url:
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
    caption: 'Morning courtyard view near Hawa Mahal',
    status: 'pending',
    created_at: new Date().toISOString(),
  },
];

export const DEMO_ACCOUNTS = [
  {
    id: 'demo-user-1',
    username: 'Explorer',
    email: 'explorer@zovitra.com',
    password: 'password123',
    role: 'user',
  },
  {
    id: 'demo-partner-1',
    username: 'Himalayan Partner',
    email: 'partner@zovitra.com',
    password: 'partner123',
    role: 'partner',
  },
  {
    id: 'demo-admin-1',
    username: 'Zovitra Admin',
    email: 'admin@zovitra.com',
    password: 'admin123',
    role: 'admin',
  },
];
