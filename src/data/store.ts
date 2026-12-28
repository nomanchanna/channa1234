import type {
  Booking,
  PopulatedBooking,
  PopulatedProperty,
  Property,
  PropertyFilters,
  PropertyType,
  SafeUser,
  User,
  UserRole,
} from '../types';

const STORAGE_KEYS = {
  users: 'sf_preview_users_v1',
  properties: 'sf_preview_properties_v1',
  bookings: 'sf_preview_bookings_v1',
  session: 'sf_preview_session_v1',
};

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function futureDateISO(daysFromNow: number): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString();
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function toSafeUser(user: User): SafeUser {
  const { password: _removed, ...safe } = user;
  return safe;
}

function readCollection<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeCollection<T>(key: string, items: T[]): void {
  localStorage.setItem(key, JSON.stringify(items));
}

export function initializeStore(): void {
  if (localStorage.getItem(STORAGE_KEYS.users)) return;

  const now = new Date().toISOString();

  const seedUsers: User[] = [
    {
      _id: 'user_host_1',
      name: 'Ali Khan',
      email: 'host@stayfinder.com',
      password: 'password123',
      role: 'host',
      profileImage: '',
      createdAt: now,
    },
    {
      _id: 'user_guest_1',
      name: 'Sara Ahmed',
      email: 'guest@stayfinder.com',
      password: 'password123',
      role: 'user',
      profileImage: '',
      createdAt: now,
    },
  ];

  const seedProperties: Property[] = [
    {
      _id: 'prop_1',
      title: 'Sunny Gulberg Loft Apartment',
      description:
        'Bright corner apartment right off Main Boulevard with floor-to-ceiling windows, fast fiber WiFi, dedicated workspace, and cozy living area. Steps from cafes and dining.',
      city: 'Lahore',
      address: '45 Gulberg III, Main Boulevard',
      pricePerNight: 65,
      propertyType: 'Apartment',
      bedrooms: 2,
      bathrooms: 2,
      amenities: ['WiFi', 'Kitchen', 'Air Conditioning', 'Workspace', 'Parking'],
      image:
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
      host: 'user_host_1',
      createdAt: now,
    },
    {
      _id: 'prop_2',
      title: 'Seaview Terrace Villa',
      description:
        'Spacious coastal villa overlooking Clifton beach with a private rooftop terrace, outdoor seating, modern kitchen, and plenty of room for families or groups.',
      city: 'Karachi',
      address: '12 Block 4, Clifton Promenade',
      pricePerNight: 145,
      propertyType: 'Villa',
      bedrooms: 4,
      bathrooms: 3,
      amenities: ['WiFi', 'Pool', 'Terrace', 'Kitchen', 'Free Parking', 'AC'],
      image:
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80',
      host: 'user_host_1',
      createdAt: now,
    },
    {
      _id: 'prop_3',
      title: 'Pine Ridge Mountain Cabin',
      description:
        'Peaceful timber cabin surrounded by pine trees with a stone fireplace, panoramic valley views, morning deck seating, and crisp mountain air.',
      city: 'Murree',
      address: '8 Whispering Pines Road, Bhurban',
      pricePerNight: 95,
      propertyType: 'Cabin',
      bedrooms: 2,
      bathrooms: 1,
      amenities: ['Fireplace', 'Mountain View', 'WiFi', 'Heating', 'Kitchen'],
      image:
        'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1000&q=80',
      host: 'user_host_1',
      createdAt: now,
    },
    {
      _id: 'prop_4',
      title: 'Minimalist F-7 Garden House',
      description:
        'Quiet single-story residence in the heart of Islamabad with a lush lawn, sunlit lounge, stocked kitchen, and quick access to Margalla hiking trails.',
      city: 'Islamabad',
      address: '29 Street 18, Sector F-7/2',
      pricePerNight: 110,
      propertyType: 'House',
      bedrooms: 3,
      bathrooms: 2,
      amenities: ['Garden', 'WiFi', 'Kitchen', 'Washer', 'Parking', 'AC'],
      image:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
      host: 'user_host_1',
      createdAt: now,
    },
    {
      _id: 'prop_5',
      title: 'Cozy Old City Studio',
      description:
        'Compact, thoughtfully styled studio apartment ideal for solo travelers or couples. Includes kitchenette, smart TV, and quiet courtyard balcony.',
      city: 'Lahore',
      address: '14 MM Alam Lane, Block K',
      pricePerNight: 42,
      propertyType: 'Studio',
      bedrooms: 1,
      bathrooms: 1,
      amenities: ['WiFi', 'Kitchenette', 'Smart TV', 'AC', 'Balcony'],
      image:
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
      host: 'user_host_1',
      createdAt: now,
    },
    {
      _id: 'prop_6',
      title: 'Quiet Guest Room near Trail 3',
      description:
        'Clean private room with en-suite bathroom inside a peaceful family home. Enjoy fresh morning coffee on the patio before heading out to explore.',
      city: 'Islamabad',
      address: '7 Kohsar Road, Sector F-6/3',
      pricePerNight: 35,
      propertyType: 'Room',
      bedrooms: 1,
      bathrooms: 1,
      amenities: ['WiFi', 'Private Bath', 'Breakfast', 'AC'],
      image:
        'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=80',
      host: 'user_host_1',
      createdAt: now,
    },
  ];

  const seedBookings: Booking[] = [
    {
      _id: 'book_1',
      user: 'user_guest_1',
      property: 'prop_1',
      checkIn: futureDateISO(7),
      checkOut: futureDateISO(10),
      totalNights: 3,
      totalPrice: 195,
      status: 'confirmed',
      createdAt: now,
    },
  ];

  writeCollection(STORAGE_KEYS.users, seedUsers);
  writeCollection(STORAGE_KEYS.properties, seedProperties);
  writeCollection(STORAGE_KEYS.bookings, seedBookings);
}

// Auth
export function getSessionUser(): SafeUser | null {
  initializeStore();
  const userId = localStorage.getItem(STORAGE_KEYS.session);
  if (!userId) return null;
  const users = readCollection<User>(STORAGE_KEYS.users);
  const found = users.find((u) => u._id === userId);
  return found ? toSafeUser(found) : null;
}

export function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  profileImage?: string;
}): SafeUser {
  initializeStore();
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (!name || !email || input.password.length < 6) {
    throw new Error('Please provide a name, valid email, and 6+ char password.');
  }

  const users = readCollection<User>(STORAGE_KEYS.users);
  if (users.some((u) => u.email === email)) {
    throw new Error('An account with this email already exists.');
  }

  const newUser: User = {
    _id: makeId('user'),
    name,
    email,
    password: input.password,
    role: input.role === 'host' ? 'host' : 'user',
    profileImage: input.profileImage?.trim() || '',
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeCollection(STORAGE_KEYS.users, users);
  localStorage.setItem(STORAGE_KEYS.session, newUser._id);
  return toSafeUser(newUser);
}

export function loginAccount(emailInput: string, password: string): SafeUser {
  initializeStore();
  const email = emailInput.trim().toLowerCase();
  const users = readCollection<User>(STORAGE_KEYS.users);
  const found = users.find((u) => u.email === email && u.password === password);
  if (!found) {
    throw new Error('Invalid email or password.');
  }
  localStorage.setItem(STORAGE_KEYS.session, found._id);
  return toSafeUser(found);
}

export function logoutAccount(): void {
  localStorage.removeItem(STORAGE_KEYS.session);
}

// Properties
function populateProperty(property: Property): PopulatedProperty {
  const users = readCollection<User>(STORAGE_KEYS.users);
  const host = users.find((u) => u._id === property.host);
  return {
    ...property,
    host: host ? toSafeUser(host) : null,
  };
}

export function listProperties(filters: PropertyFilters = {}): PopulatedProperty[] {
  initializeStore();
  const properties = readCollection<Property>(STORAGE_KEYS.properties);

  const cityQuery = filters.city?.trim().toLowerCase() || '';
  const typeFilter = filters.propertyType?.trim() || '';
  const hasMin = filters.minPrice !== undefined && filters.minPrice !== '';
  const hasMax = filters.maxPrice !== undefined && filters.maxPrice !== '';
  const minVal = hasMin ? Number(filters.minPrice) : 0;
  const maxVal = hasMax ? Number(filters.maxPrice) : Infinity;

  return properties
    .filter((p) => {
      if (cityQuery && !p.city.toLowerCase().includes(cityQuery)) return false;
      if (typeFilter && typeFilter !== 'All' && p.propertyType !== typeFilter) {
        return false;
      }
      if (hasMin && p.pricePerNight < minVal) return false;
      if (hasMax && p.pricePerNight > maxVal) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(populateProperty);
}

export function getProperty(id: string): PopulatedProperty {
  initializeStore();
  const properties = readCollection<Property>(STORAGE_KEYS.properties);
  const found = properties.find((p) => p._id === id);
  if (!found) throw new Error('Property not found.');
  return populateProperty(found);
}

export function listHostProperties(hostId: string): Property[] {
  initializeStore();
  return readCollection<Property>(STORAGE_KEYS.properties)
    .filter((p) => p.host === hostId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function addProperty(
  hostUser: SafeUser,
  input: {
    title: string;
    description: string;
    city: string;
    address: string;
    pricePerNight: number;
    propertyType: PropertyType;
    bedrooms: number;
    bathrooms: number;
    amenities: string;
    image: string;
  }
): Property {
  if (hostUser.role !== 'host') {
    throw new Error('Only host accounts can create properties.');
  }
  if (input.pricePerNight < 0) {
    throw new Error('Price per night cannot be negative.');
  }

  const properties = readCollection<Property>(STORAGE_KEYS.properties);
  const created: Property = {
    _id: makeId('prop'),
    title: input.title.trim(),
    description: input.description.trim(),
    city: input.city.trim(),
    address: input.address.trim(),
    pricePerNight: Number(input.pricePerNight),
    propertyType: input.propertyType,
    bedrooms: Number(input.bedrooms),
    bathrooms: Number(input.bathrooms),
    amenities: input.amenities
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    image: input.image.trim(),
    host: hostUser._id,
    createdAt: new Date().toISOString(),
  };

  properties.unshift(created);
  writeCollection(STORAGE_KEYS.properties, properties);
  return created;
}

export function editProperty(
  hostUser: SafeUser,
  propertyId: string,
  input: {
    title: string;
    description: string;
    city: string;
    address: string;
    pricePerNight: number;
    propertyType: PropertyType;
    bedrooms: number;
    bathrooms: number;
    amenities: string;
    image: string;
  }
): Property {
  const properties = readCollection<Property>(STORAGE_KEYS.properties);
  const idx = properties.findIndex((p) => p._id === propertyId);
  if (idx === -1) throw new Error('Property not found.');
  if (properties[idx].host !== hostUser._id) {
    throw new Error('You cannot edit another host’s property.');
  }

  const updated: Property = {
    ...properties[idx],
    title: input.title.trim(),
    description: input.description.trim(),
    city: input.city.trim(),
    address: input.address.trim(),
    pricePerNight: Number(input.pricePerNight),
    propertyType: input.propertyType,
    bedrooms: Number(input.bedrooms),
    bathrooms: Number(input.bathrooms),
    amenities: input.amenities
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    image: input.image.trim(),
  };

  properties[idx] = updated;
  writeCollection(STORAGE_KEYS.properties, properties);
  return updated;
}

export function removeProperty(hostUser: SafeUser, propertyId: string): void {
  const properties = readCollection<Property>(STORAGE_KEYS.properties);
  const target = properties.find((p) => p._id === propertyId);
  if (!target) throw new Error('Property not found.');
  if (target.host !== hostUser._id) {
    throw new Error('You cannot delete another host’s property.');
  }
  writeCollection(
    STORAGE_KEYS.properties,
    properties.filter((p) => p._id !== propertyId)
  );
}

// Bookings
function validateDates(checkIn: string, checkOut: string) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error('Please provide valid check-in and check-out dates.');
  }
  start.setUTCHours(0, 0, 0, 0);
  end.setUTCHours(0, 0, 0, 0);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (start < today) throw new Error('Check-in date cannot be in the past.');
  if (end <= start) throw new Error('Check-out date must be after check-in date.');

  const totalNights = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  if (totalNights < 1) throw new Error('Booking must be at least 1 night.');
  return { start, end, totalNights };
}

function hasOverlap(
  bookings: Booking[],
  propertyId: string,
  start: Date,
  end: Date,
  excludeId?: string
): boolean {
  return bookings.some((b) => {
    if (b.property !== propertyId || b.status !== 'confirmed') return false;
    if (excludeId && b._id === excludeId) return false;
    const bStart = new Date(b.checkIn);
    const bEnd = new Date(b.checkOut);
    return bStart < end && bEnd > start;
  });
}

function populateBooking(booking: Booking): PopulatedBooking {
  const users = readCollection<User>(STORAGE_KEYS.users);
  const properties = readCollection<Property>(STORAGE_KEYS.properties);
  const u = users.find((x) => x._id === booking.user);
  const p = properties.find((x) => x._id === booking.property);
  return {
    ...booking,
    user: u ? toSafeUser(u) : null,
    property: p || null,
  };
}

export function getBookedRanges(
  propertyId: string
): Array<{ _id: string; checkIn: string; checkOut: string }> {
  initializeStore();
  return readCollection<Booking>(STORAGE_KEYS.bookings)
    .filter((b) => b.property === propertyId && b.status === 'confirmed')
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
    .map((b) => ({ _id: b._id, checkIn: b.checkIn, checkOut: b.checkOut }));
}

export function createReservation(
  user: SafeUser,
  propertyId: string,
  checkIn: string,
  checkOut: string
): PopulatedBooking {
  if (user.role !== 'user') {
    throw new Error(
      'Host accounts cannot book properties. Please log in with a guest account.'
    );
  }
  const properties = readCollection<Property>(STORAGE_KEYS.properties);
  const property = properties.find((p) => p._id === propertyId);
  if (!property) throw new Error('Property not found.');

  const { start, end, totalNights } = validateDates(checkIn, checkOut);
  const bookings = readCollection<Booking>(STORAGE_KEYS.bookings);

  if (hasOverlap(bookings, property._id, start, end)) {
    throw new Error(
      'These dates are already booked. Please choose different dates.'
    );
  }

  const booking: Booking = {
    _id: makeId('book'),
    user: user._id,
    property: property._id,
    checkIn: start.toISOString(),
    checkOut: end.toISOString(),
    totalNights,
    totalPrice: totalNights * property.pricePerNight,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  bookings.unshift(booking);
  writeCollection(STORAGE_KEYS.bookings, bookings);
  return populateBooking(booking);
}

export function listUserBookings(userId: string): PopulatedBooking[] {
  initializeStore();
  return readCollection<Booking>(STORAGE_KEYS.bookings)
    .filter((b) => b.user === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(populateBooking);
}

export function listHostBookings(hostId: string): PopulatedBooking[] {
  initializeStore();
  const hostPropertyIds = new Set(
    readCollection<Property>(STORAGE_KEYS.properties)
      .filter((p) => p.host === hostId)
      .map((p) => p._id)
  );
  return readCollection<Booking>(STORAGE_KEYS.bookings)
    .filter((b) => hostPropertyIds.has(b.property))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(populateBooking);
}

export function updateReservationDates(
  user: SafeUser,
  bookingId: string,
  checkIn: string,
  checkOut: string
): PopulatedBooking {
  const bookings = readCollection<Booking>(STORAGE_KEYS.bookings);
  const idx = bookings.findIndex((b) => b._id === bookingId);
  if (idx === -1) throw new Error('Booking not found.');

  const booking = bookings[idx];
  if (booking.user !== user._id) {
    throw new Error('You can only update your own bookings.');
  }
  if (booking.status === 'cancelled') {
    throw new Error('Cancelled bookings cannot be updated.');
  }

  const properties = readCollection<Property>(STORAGE_KEYS.properties);
  const property = properties.find((p) => p._id === booking.property);
  if (!property) {
    throw new Error('The property for this booking no longer exists.');
  }

  const { start, end, totalNights } = validateDates(checkIn, checkOut);
  if (hasOverlap(bookings, booking.property, start, end, booking._id)) {
    throw new Error(
      'Selected dates overlap with another confirmed booking. Please choose different dates.'
    );
  }

  const updated: Booking = {
    ...booking,
    checkIn: start.toISOString(),
    checkOut: end.toISOString(),
    totalNights,
    totalPrice: totalNights * property.pricePerNight,
  };

  bookings[idx] = updated;
  writeCollection(STORAGE_KEYS.bookings, bookings);
  return populateBooking(updated);
}

export function cancelReservation(
  user: SafeUser,
  bookingId: string
): PopulatedBooking {
  const bookings = readCollection<Booking>(STORAGE_KEYS.bookings);
  const idx = bookings.findIndex((b) => b._id === bookingId);
  if (idx === -1) throw new Error('Booking not found.');

  const booking = bookings[idx];
  if (booking.user !== user._id) {
    throw new Error('You can only cancel your own bookings.');
  }
  if (booking.status === 'cancelled') {
    throw new Error('This booking is already cancelled.');
  }

  bookings[idx] = { ...booking, status: 'cancelled' };
  writeCollection(STORAGE_KEYS.bookings, bookings);
  return populateBooking(bookings[idx]);
}
