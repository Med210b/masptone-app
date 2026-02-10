
export enum BookingSource {
  BOOKING_COM = "Booking.com",
  AIRBNB = "Airbnb",
  DIRECT = "Direct/Facebook",
  TEAM_MEMBER = "Team Member",
  PROPERTY_FINDER = "Property Finder"
}

export interface User {
  name: string;
  email: string;
  avatarUrl: string;
  isVip?: boolean;
  allowedProperties?: string[];
  canManageBookings?: boolean;
}

export interface Booking {
  id: string;
  propertyName: string;
  guestName: string;
  checkIn: string; // ISO YYYY-MM-DD
  checkOut: string; // ISO YYYY-MM-DD
  source: BookingSource | string;
  basePrice: number; // Commissionable Amount
  taxRate: number;
  commissionRate: number; // Percentage (kept for fallback)
  commissionValue?: number; // Exact amount from screenshot
  rooms: number;
}

export interface Financials {
  nights: number;
  tourismFee: number;
  commissionAmount: number;
  taxAmount: number;
  bookingTotal: number; // Base + Tax (Matches Screenshot Total)
  netRevenue: number; // Base - Commission
}
