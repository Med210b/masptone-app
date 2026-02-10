
import { Booking, Financials, User } from './types';

export const PROPERTIES = [
  {
    name: "WESTWOOD 1006",
    imageUrl: "https://i.postimg.cc/T3zTsRcM/IMG-20251209-WA0014.jpg",
    location: "Al Furjan, Dubai"
  },
  {
    name: "The Cloud A-204",
    imageUrl: "https://i.postimg.cc/SNXFbBRz/cloud-6.png",
    location: "Jumeirah Village Triangle, Dubai"
  }
];

const VALID_USERS: (User & { password: string })[] = [
  {
    email: "admin@mapstonegroup.com",
    password: "Mapstone@2025",
    name: "Fathi",
    avatarUrl: "https://i.postimg.cc/FHnTr8Lm/image.png",
    canManageBookings: true
  },
  {
    email: "contact@mapstonegroup.com",
    password: "Mapstone@2026",
    name: "Mohamed",
    avatarUrl: "https://i.postimg.cc/R0HLMFmM/Whats-App-Image-2025-11-04-at-22-41-46-20597781.jpg",
    canManageBookings: true
  },
  {
    email: "adeline@mapstonegroup.com",
    password: "Mapstone2026",
    name: "Adeline",
    avatarUrl: "", // VIP Badge used instead
    isVip: true,
    // allowedProperties removed to grant access to all properties
    canManageBookings: false
  }
];

export const authenticateUser = (email: string, password: string): User | null => {
  const user = VALID_USERS.find(u => u.email === email && u.password === password);
  if (user) {
    return {
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      isVip: user.isVip,
      allowedProperties: user.allowedProperties,
      canManageBookings: user.canManageBookings
    };
  }
  return null;
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};

export const calculateFinancials = (booking: Booking): Financials => {
  const checkInDate = new Date(booking.checkIn);
  const checkOutDate = new Date(booking.checkOut);
  
  // Calculate nights
  const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
  const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  const actualNights = nights === 0 ? 1 : nights;

  // Tourism Dirham Fee: 10 AED * Nights * Rooms (Separate Item)
  const tourismFee = 10 * actualNights * booking.rooms;

  // Tax: Base * (Rate / 100)
  const taxAmount = booking.basePrice * (booking.taxRate / 100);

  // Booking Total (The amount shown on Booking.com/Screenshot usually Base + VAT)
  // We do NOT add Tourism Fee here as requested ("don't deducate/include").
  const bookingTotal = booking.basePrice + taxAmount;

  // Commission: Use exact value if provided, else calc percentage
  const commissionAmount = booking.commissionValue !== undefined
    ? booking.commissionValue
    : booking.basePrice * (booking.commissionRate / 100);

  // Net Revenue: Base - Commission
  const netRevenue = booking.basePrice - commissionAmount;

  return {
    nights: actualNights,
    tourismFee,
    commissionAmount,
    taxAmount,
    bookingTotal,
    netRevenue
  };
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED' }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export const convertImageToBase64 = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url, { mode: 'cors' });
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.warn('Image to Base64 conversion failed, falling back to URL', error);
    return url;
  }
};

// Dummy Data Generator - Updated with EXACT figures from screenshots
export const getInitialBookings = (): Booking[] => {
  return [
    // --- WESTWOOD 1006 CHAIN ---
    {
      id: 'muboriz',
      propertyName: 'WESTWOOD 1006',
      guestName: 'Muboriz Saidasanshoev',
      checkIn: '2026-01-16',
      checkOut: '2026-01-17',
      source: 'Airbnb',
      // Airbnb: Base is Gross Earnings (351.12), Comm is Service Fee (11.04), Payout is 340.08
      basePrice: 351.12, 
      taxRate: 0, // Airbnb handles tax internally or it's included
      commissionRate: 0, // Overridden below
      commissionValue: 11.04,
      rooms: 1
    },
    {
      id: 'wenyu',
      propertyName: 'WESTWOOD 1006',
      guestName: 'Wen Yu He',
      checkIn: '2026-01-17',
      checkOut: '2026-01-18',
      source: 'Airbnb',
      // Airbnb: Base (351.12), Comm (11.06), Payout (340.06)
      basePrice: 351.12, 
      taxRate: 0,
      commissionRate: 0, 
      commissionValue: 11.06,
      rooms: 1
    },
    {
      id: 'ilze1',
      propertyName: 'WESTWOOD 1006',
      guestName: 'Ilze Aleksandreja',
      checkIn: '2026-01-18',
      checkOut: '2026-01-29',
      source: 'Booking.com',
      basePrice: 3740.00, // Commissionable Amount
      taxRate: 5, // Implied from Total (3927 / 3740 = 1.05)
      commissionRate: 0,
      commissionValue: 659.17, // Exact from screenshot
      rooms: 1
    },
    {
      id: 'ilze2',
      propertyName: 'WESTWOOD 1006',
      guestName: 'Ilze Aleksandreja',
      checkIn: '2026-01-29',
      checkOut: '2026-02-08',
      source: 'Booking.com',
      basePrice: 4250.00, // Commissionable Amount
      taxRate: 5, // Implied (4462.50 / 4250 = 1.05)
      commissionRate: 0,
      commissionValue: 749.06, // Exact from screenshot
      rooms: 1
    },
    {
      id: 'bassel',
      propertyName: 'WESTWOOD 1006',
      guestName: 'Bassel AL Jazairi',
      checkIn: '2026-02-08',
      checkOut: '2026-02-15',
      source: 'Booking.com',
      basePrice: 2975.00, // Commissionable Amount
      taxRate: 5, // Implied (3123.75 / 2975 = 1.05)
      commissionRate: 0,
      commissionValue: 524.34, // Exact from screenshot
      rooms: 1
    },

    // --- THE CLOUD A-204 ---
    {
      id: 'chirine',
      propertyName: 'The Cloud A-204',
      guestName: 'Chirine El Sebai',
      checkIn: '2026-01-25',
      checkOut: '2026-01-26',
      source: 'Booking.com',
      basePrice: 424.15, // Commissionable Amount
      taxRate: 5, // Implied (445.36 / 424.15 = 1.05)
      commissionRate: 0,
      commissionValue: 74.76, // Exact from screenshot
      rooms: 1
    },
    {
      id: 'sika',
      propertyName: 'The Cloud A-204',
      guestName: 'Sika Shammar',
      checkIn: '2026-01-26',
      checkOut: '2026-02-18',
      source: 'Booking.com',
      basePrice: 9755.45, // Commissionable Amount
      taxRate: 5, // Implied (10243.22 / 9755.45 = 1.05)
      commissionRate: 0,
      commissionValue: 1719.40, // Exact from screenshot
      rooms: 1
    }
  ];
};
