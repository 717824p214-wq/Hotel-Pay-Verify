import { useState, useEffect, useCallback } from "react";
import { Booking, PaymentStatus } from "../types";
import { subDays, formatISO } from "date-fns";

const STORAGE_KEY = "hotel_bookings";

const generateId = (prefix: string, length: number) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = prefix;
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const INITIAL_MOCK_DATA: Booking[] = [
  {
    id: "HTL-X8B9Q2",
    guestName: "Eleanor Vance",
    guestEmail: "eleanor.v@example.com",
    guestPhone: "+1 (555) 123-4567",
    roomType: "Deluxe",
    roomNumber: "402",
    checkIn: formatISO(new Date()),
    checkOut: formatISO(subDays(new Date(), -3)),
    numGuests: 2,
    amount: 447,
    paymentMethod: "qr",
    transactionId: "TXN-A1B2C3D4E5",
    paymentStatus: "verified",
    verifiedBy: "James Manager",
    verifiedAt: formatISO(new Date()),
    createdAt: formatISO(subDays(new Date(), 2)),
    receiptNumber: "RCP-9988776655"
  },
  {
    id: "HTL-K9M2N1",
    guestName: "Chidi Anagonye",
    guestEmail: "chidi.a@example.com",
    guestPhone: "+1 (555) 987-6543",
    roomType: "Standard",
    roomNumber: "105",
    checkIn: formatISO(subDays(new Date(), -1)),
    checkOut: formatISO(subDays(new Date(), -4)),
    numGuests: 1,
    amount: 267,
    paymentMethod: "bank_transfer",
    transactionId: "TXN-Z9Y8X7W6V5",
    paymentStatus: "pending",
    createdAt: formatISO(subDays(new Date(), 1)),
    receiptNumber: "RCP-1122334455"
  },
  {
    id: "HTL-P4R7T9",
    guestName: "Tahani Al-Jamil",
    guestEmail: "tahani@example.com",
    guestPhone: "+44 7700 900077",
    roomType: "Presidential",
    roomNumber: "PH-1",
    checkIn: formatISO(subDays(new Date(), -5)),
    checkOut: formatISO(subDays(new Date(), -10)),
    numGuests: 4,
    amount: 2495,
    paymentMethod: "bank_transfer",
    transactionId: "TXN-Q1W2E3R4T5",
    paymentStatus: "verified",
    verifiedBy: "Sarah Finance",
    verifiedAt: formatISO(subDays(new Date(), 3)),
    createdAt: formatISO(subDays(new Date(), 4)),
    receiptNumber: "RCP-5544332211"
  },
  {
    id: "HTL-L3V8C4",
    guestName: "Jason Mendoza",
    guestEmail: "jason.dj@example.com",
    guestPhone: "+1 (555) 333-2222",
    roomType: "Suite",
    roomNumber: "TBD",
    checkIn: formatISO(subDays(new Date(), -14)),
    checkOut: formatISO(subDays(new Date(), -16)),
    numGuests: 2,
    amount: 498,
    paymentMethod: "qr",
    transactionId: "TXN-M9N8B7V6C5",
    paymentStatus: "failed",
    createdAt: formatISO(new Date()),
    receiptNumber: "RCP-0099887766"
  },
  {
    id: "HTL-D5F6G7",
    guestName: "Michael Realman",
    guestEmail: "michael@example.com",
    guestPhone: "+1 (555) 777-8888",
    roomType: "Standard",
    roomNumber: "210",
    checkIn: formatISO(subDays(new Date(), 5)),
    checkOut: formatISO(subDays(new Date(), 2)),
    numGuests: 2,
    amount: 267,
    paymentMethod: "cash",
    transactionId: "TXN-H1J2K3L4M5",
    paymentStatus: "verified",
    verifiedBy: "Front Desk Admin",
    verifiedAt: formatISO(subDays(new Date(), 6)),
    createdAt: formatISO(subDays(new Date(), 6)),
    receiptNumber: "RCP-6677889900"
  },
  {
    id: "HTL-W2E3R4",
    guestName: "Janet Badplace",
    guestEmail: "janet@example.com",
    guestPhone: "+1 (555) 000-0000",
    roomType: "Deluxe",
    roomNumber: "TBD",
    checkIn: formatISO(subDays(new Date(), -2)),
    checkOut: formatISO(subDays(new Date(), -5)),
    numGuests: 3,
    amount: 447,
    paymentMethod: "qr",
    transactionId: "TXN-P0O9I8U7Y6",
    paymentStatus: "pending",
    createdAt: formatISO(new Date()),
    receiptNumber: "RCP-3344556677"
  },
  {
    id: "HTL-T9Y8U7",
    guestName: "Simone Garnett",
    guestEmail: "simone@example.com",
    guestPhone: "+44 7700 900123",
    roomType: "Suite",
    roomNumber: "505",
    checkIn: formatISO(subDays(new Date(), 10)),
    checkOut: formatISO(subDays(new Date(), 8)),
    numGuests: 2,
    amount: 498,
    paymentMethod: "bank_transfer",
    transactionId: "TXN-L5K4J3H2G1",
    paymentStatus: "verified",
    verifiedBy: "James Manager",
    verifiedAt: formatISO(subDays(new Date(), 11)),
    createdAt: formatISO(subDays(new Date(), 12)),
    receiptNumber: "RCP-2211009988"
  },
  {
    id: "HTL-I8O9P0",
    guestName: "Brent Norwalk",
    guestEmail: "brent@example.com",
    guestPhone: "+1 (555) 444-5555",
    roomType: "Presidential",
    roomNumber: "TBD",
    checkIn: formatISO(subDays(new Date(), -7)),
    checkOut: formatISO(subDays(new Date(), -9)),
    numGuests: 2,
    amount: 998,
    paymentMethod: "qr",
    transactionId: "TXN-A1S2D3F4G5",
    paymentStatus: "pending",
    createdAt: formatISO(new Date()),
    receiptNumber: "RCP-7766554433"
  }
];

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setBookings(JSON.parse(stored));
      } catch (e) {
        setBookings(INITIAL_MOCK_DATA);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_DATA));
      }
    } else {
      setBookings(INITIAL_MOCK_DATA);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_DATA));
    }
    setIsLoaded(true);
  }, []);

  const saveBookings = useCallback((newBookings: Booking[]) => {
    setBookings(newBookings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newBookings));
  }, []);

  const addBooking = useCallback((bookingData: Omit<Booking, "id" | "transactionId" | "receiptNumber" | "createdAt" | "paymentStatus">) => {
    const newBooking: Booking = {
      ...bookingData,
      id: generateId("HTL-", 6),
      transactionId: generateId("TXN-", 10),
      receiptNumber: generateId("RCP-", 10),
      createdAt: new Date().toISOString(),
      paymentStatus: "pending",
    };
    
    const updated = [newBooking, ...bookings];
    saveBookings(updated);
    return newBooking;
  }, [bookings, saveBookings]);

  const updateBookingStatus = useCallback((transactionId: string, status: PaymentStatus, staffName?: string, screenshot?: string) => {
    const updated = bookings.map(b => {
      if (b.transactionId === transactionId) {
        return {
          ...b,
          paymentStatus: status,
          ...(status === "verified" ? { verifiedBy: staffName, verifiedAt: new Date().toISOString() } : {}),
          ...(screenshot ? { paymentScreenshot: screenshot } : {})
        };
      }
      return b;
    });
    saveBookings(updated);
  }, [bookings, saveBookings]);

  const getBookingByTransactionId = useCallback((transactionId: string) => {
    return bookings.find(b => b.transactionId === transactionId);
  }, [bookings]);

  return {
    bookings,
    isLoaded,
    addBooking,
    updateBookingStatus,
    getBookingByTransactionId,
    generateId
  };
}
