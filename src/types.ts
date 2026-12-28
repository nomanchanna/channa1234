export type UserRole = 'user' | 'host';

export type PropertyType =
  | 'Apartment'
  | 'House'
  | 'Villa'
  | 'Cabin'
  | 'Studio'
  | 'Room';

export interface User {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  profileImage: string;
  createdAt: string;
}

export interface SafeUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage: string;
  createdAt: string;
}

export interface Property {
  _id: string;
  title: string;
  description: string;
  city: string;
  address: string;
  pricePerNight: number;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  image: string;
  host: string;
  createdAt: string;
}

export interface PopulatedProperty extends Omit<Property, 'host'> {
  host: SafeUser | null;
}

export interface Booking {
  _id: string;
  user: string;
  property: string;
  checkIn: string;
  checkOut: string;
  totalNights: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface PopulatedBooking extends Omit<Booking, 'user' | 'property'> {
  user: SafeUser | null;
  property: Property | null;
}

export interface PropertyFilters {
  city?: string;
  propertyType?: string;
  minPrice?: string;
  maxPrice?: string;
}

export type RouteState =
  | { page: 'home' }
  | { page: 'property'; propertyId: string }
  | { page: 'login' }
  | { page: 'register' }
  | { page: 'my-bookings' }
  | { page: 'host' };
