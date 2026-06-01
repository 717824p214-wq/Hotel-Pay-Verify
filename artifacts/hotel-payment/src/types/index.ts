export type PaymentStatus = "pending" | "verified" | "failed";
export type PaymentMethod = "qr" | "bank_transfer" | "cash";

export interface Booking {
  id: string;               // "HTL-XXXXXX"
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  roomType: string;         // "Standard" | "Deluxe" | "Suite" | "Presidential"
  roomNumber: string;
  checkIn: string;          // ISO date
  checkOut: string;         // ISO date
  numGuests: number;
  specialRequests?: string;
  amount: number;
  paymentMethod: PaymentMethod;
  transactionId: string;    // auto-generated TXN-XXXXXXXXXX
  paymentStatus: PaymentStatus;
  paymentScreenshot?: string; // base64
  verifiedBy?: string;      // staff name
  verifiedAt?: string;      // ISO datetime
  createdAt: string;        // ISO datetime
  receiptNumber: string;    // RCP-XXXXXXXXXX
}
