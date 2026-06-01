import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useBookings } from "@/hooks/use-bookings";
import { Booking, PaymentMethod } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { format, differenceInDays, parseISO } from "date-fns";
import { CheckCircle2, Printer, QrCode, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ROOM_RATES: Record<string, number> = {
  Standard: 89,
  Deluxe: 149,
  Suite: 249,
  Presidential: 499,
};

const ROOM_NUMBERS: Record<string, string[]> = {
  Standard: ["101", "102", "103", "104", "105", "201", "202", "210"],
  Deluxe: ["301", "302", "401", "402", "403"],
  Suite: ["501", "502", "503", "505"],
  Presidential: ["PH-1", "PH-2"],
};

const bookingSchema = z.object({
  guestName: z.string().min(2, "Name must be at least 2 characters"),
  guestEmail: z.string().email("Invalid email address"),
  guestPhone: z.string().min(7, "Phone number required"),
  roomType: z.enum(["Standard", "Deluxe", "Suite", "Presidential"]),
  roomNumber: z.string().min(1, "Room number required"),
  checkIn: z.string().min(1, "Check-in date required"),
  checkOut: z.string().min(1, "Check-out date required"),
  numGuests: z.coerce.number().min(1).max(10),
  specialRequests: z.string().optional(),
  paymentMethod: z.enum(["qr", "bank_transfer", "cash"]),
}).refine(data => {
  if (!data.checkIn || !data.checkOut) return true;
  return new Date(data.checkOut) > new Date(data.checkIn);
}, {
  message: "Check-out must be after check-in",
  path: ["checkOut"],
});

type BookingFormValues = z.infer<typeof bookingSchema>;

function QRCodeSVG({ value }: { value: string }) {
  const seed = value.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const rand = (i: number) => ((seed * 9301 + 49297 * i) % 233280) / 233280;
  const size = 11;
  const cells = Array.from({ length: size * size }, (_, idx) => {
    const row = Math.floor(idx / size);
    const col = idx % size;
    const isBorder = row === 0 || row === size - 1 || col === 0 || col === size - 1;
    const isCornerFinder = (
      (row < 3 && col < 3) ||
      (row < 3 && col >= size - 3) ||
      (row >= size - 3 && col < 3)
    );
    if (isBorder || isCornerFinder) return true;
    return rand(idx) > 0.5;
  });

  return (
    <svg viewBox="0 0 110 110" className="w-40 h-40" xmlns="http://www.w3.org/2000/svg">
      <rect width="110" height="110" fill="white" />
      {cells.map((filled, idx) => {
        const row = Math.floor(idx / size);
        const col = idx % size;
        return filled ? (
          <rect
            key={idx}
            x={col * 10}
            y={row * 10}
            width="10"
            height="10"
            fill="#1e3a5f"
          />
        ) : null;
      })}
    </svg>
  );
}

function ReceiptView({ booking }: { booking: Booking }) {
  const nights = differenceInDays(parseISO(booking.checkOut), parseISO(booking.checkIn));
  const rate = ROOM_RATES[booking.roomType] ?? booking.amount / Math.max(nights, 1);
  const subtotal = rate * Math.max(nights, 1);
  const tax = Math.round(subtotal * 0.1 * 100) / 100;
  const total = subtotal + tax;

  return (
    <div className="bg-white text-black p-8 font-sans text-sm max-w-md mx-auto border border-gray-200" id="receipt-print">
      <div className="text-center mb-6">
        <div className="text-2xl font-serif font-bold text-[#1e3a5f]">THE GRAND REPLIT</div>
        <div className="text-xs text-gray-500 mt-1">123 Prestige Boulevard, Suite City, SC 90210</div>
        <div className="text-xs text-gray-500">Tel: +1 (800) GRAND-RL | reception@grandreplithotel.com</div>
        <div className="mt-3 text-base font-bold tracking-widest text-gray-700 border-t border-b border-gray-300 py-1">PAYMENT RECEIPT</div>
      </div>

      <div className="grid grid-cols-2 gap-1 text-xs mb-4">
        <div><span className="text-gray-500">Receipt No:</span> <span className="font-semibold">{booking.receiptNumber}</span></div>
        <div><span className="text-gray-500">Booking ID:</span> <span className="font-semibold">{booking.id}</span></div>
        <div><span className="text-gray-500">Date Issued:</span> <span className="font-semibold">{format(new Date(), "MMM d, yyyy")}</span></div>
        <div><span className="text-gray-500">Status:</span> <span className={`font-semibold uppercase ${booking.paymentStatus === "verified" ? "text-green-700" : booking.paymentStatus === "failed" ? "text-red-700" : "text-yellow-700"}`}>{booking.paymentStatus}</span></div>
      </div>

      <Separator className="my-3" />

      <div className="mb-3">
        <div className="font-semibold text-gray-700 mb-1">Guest Information</div>
        <div className="text-xs space-y-0.5">
          <div>{booking.guestName}</div>
          <div className="text-gray-500">{booking.guestEmail} | {booking.guestPhone}</div>
        </div>
      </div>

      <div className="mb-3">
        <div className="font-semibold text-gray-700 mb-1">Room Details</div>
        <div className="text-xs space-y-0.5">
          <div className="flex justify-between"><span>{booking.roomType} Room #{booking.roomNumber}</span><span>{booking.numGuests} guest(s)</span></div>
          <div className="flex justify-between text-gray-500">
            <span>Check-in: {format(parseISO(booking.checkIn), "MMM d, yyyy")}</span>
            <span>Check-out: {format(parseISO(booking.checkOut), "MMM d, yyyy")}</span>
          </div>
          <div className="text-gray-500">{nights} night(s) stay</div>
        </div>
      </div>

      <Separator className="my-3" />

      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1"><span>Room rate ({nights} nights × ${rate}/night)</span><span>${subtotal.toFixed(2)}</span></div>
        <div className="flex justify-between text-xs mb-1 text-gray-500"><span>Tax (10%)</span><span>${tax.toFixed(2)}</span></div>
        <div className="flex justify-between font-bold text-sm mt-2 pt-2 border-t border-gray-300"><span>TOTAL AMOUNT</span><span>${total.toFixed(2)}</span></div>
      </div>

      <div className="text-xs mb-3">
        <span className="text-gray-500">Payment Method: </span>
        <span className="font-medium capitalize">{booking.paymentMethod.replace("_", " ")}</span>
        <span className="text-gray-500 ml-3">Transaction ID: </span>
        <span className="font-mono font-medium">{booking.transactionId}</span>
      </div>

      <div className="text-center mt-6 text-xs text-gray-400 border-t border-gray-200 pt-3">
        Thank you for choosing The Grand Replit. We hope to see you again.
      </div>
    </div>
  );
}

export default function NewBooking() {
  const { addBooking } = useBookings();
  const { toast } = useToast();
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);
  const [showQR, setShowQR] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [selectedRoomType, setSelectedRoomType] = useState<string>("");

  const today = format(new Date(), "yyyy-MM-dd");

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      guestName: "",
      guestEmail: "",
      guestPhone: "",
      roomType: undefined,
      roomNumber: "",
      checkIn: today,
      checkOut: "",
      numGuests: 1,
      specialRequests: "",
      paymentMethod: "qr",
    },
  });

  const watchRoomType = form.watch("roomType");
  const watchCheckIn = form.watch("checkIn");
  const watchCheckOut = form.watch("checkOut");

  const nights =
    watchCheckIn && watchCheckOut && new Date(watchCheckOut) > new Date(watchCheckIn)
      ? differenceInDays(new Date(watchCheckOut), new Date(watchCheckIn))
      : 0;

  const totalAmount = nights > 0 ? (ROOM_RATES[watchRoomType] ?? 0) * nights : 0;

  function onSubmit(values: BookingFormValues) {
    const booking = addBooking({
      ...values,
      amount: totalAmount || 0,
    });
    setCreatedBooking(booking);
    setShowQR(true);
    toast({ title: "Booking Created", description: `Booking ${booking.id} has been created successfully.` });
  }

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold tracking-tight">New Booking</h1>
        <p className="text-muted-foreground mt-1">Register a new guest booking and generate payment reference.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Guest Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Guest Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="guestName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl><Input placeholder="Eleanor Vance" data-testid="input-guest-name" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="guestEmail" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl><Input type="email" placeholder="guest@example.com" data-testid="input-guest-email" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="guestPhone" render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl><Input placeholder="+1 (555) 000-0000" data-testid="input-guest-phone" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="numGuests" render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Guests</FormLabel>
                  <FormControl><Input type="number" min={1} max={10} data-testid="input-num-guests" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          {/* Room Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Room & Stay Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="roomType" render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Type</FormLabel>
                  <Select onValueChange={(val) => { field.onChange(val); setSelectedRoomType(val); form.setValue("roomNumber", ""); }} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-room-type">
                        <SelectValue placeholder="Select room type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(ROOM_RATES).map(([type, rate]) => (
                        <SelectItem key={type} value={type}>
                          {type} — ${rate}/night
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="roomNumber" render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Number</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={!watchRoomType}>
                    <FormControl>
                      <SelectTrigger data-testid="select-room-number">
                        <SelectValue placeholder="Select room" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(ROOM_NUMBERS[watchRoomType] ?? []).map((num) => (
                        <SelectItem key={num} value={num}>{num}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="checkIn" render={({ field }) => (
                <FormItem>
                  <FormLabel>Check-in Date</FormLabel>
                  <FormControl><Input type="date" min={today} data-testid="input-check-in" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="checkOut" render={({ field }) => (
                <FormItem>
                  <FormLabel>Check-out Date</FormLabel>
                  <FormControl><Input type="date" min={watchCheckIn || today} data-testid="input-check-out" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>

            {nights > 0 && (
              <div className="px-6 pb-4">
                <div className="rounded-md bg-primary/10 border border-primary/20 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">{nights} night(s) × ${ROOM_RATES[watchRoomType] ?? 0}/night</div>
                    <div className="text-xs text-muted-foreground">Excludes taxes and fees</div>
                  </div>
                  <div className="text-xl font-bold text-primary">${totalAmount.toLocaleString()}</div>
                </div>
              </div>
            )}
          </Card>

          {/* Payment & Special Requests */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Payment & Notes</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="paymentMethod" render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-payment-method">
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="qr">QR Code Payment</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="specialRequests" render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Special Requests</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Late check-in, extra pillows, dietary requirements..." data-testid="input-special-requests" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" size="lg" className="px-8" data-testid="button-submit-booking">
              Create Booking
            </Button>
          </div>
        </form>
      </Form>

      {/* QR Code Modal */}
      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-serif">
              <CheckCircle2 className="h-5 w-5 text-chart-1" />
              Booking Confirmed
            </DialogTitle>
          </DialogHeader>
          {createdBooking && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-muted rounded p-3">
                  <div className="text-xs text-muted-foreground">Booking ID</div>
                  <div className="font-mono font-bold text-primary text-base">{createdBooking.id}</div>
                </div>
                <div className="bg-muted rounded p-3">
                  <div className="text-xs text-muted-foreground">Transaction ID</div>
                  <div className="font-mono font-bold text-sm">{createdBooking.transactionId}</div>
                </div>
                <div className="bg-muted rounded p-3">
                  <div className="text-xs text-muted-foreground">Amount Due</div>
                  <div className="font-bold text-lg">${createdBooking.amount.toLocaleString()}</div>
                </div>
                <div className="bg-muted rounded p-3">
                  <div className="text-xs text-muted-foreground">Receipt No.</div>
                  <div className="font-mono font-medium text-sm">{createdBooking.receiptNumber}</div>
                </div>
              </div>

              <div className="flex flex-col items-center p-4 bg-white border rounded-lg">
                <div className="text-xs text-gray-500 mb-2 uppercase tracking-wide">QR Payment Reference</div>
                <QRCodeSVG value={`${createdBooking.id}|${createdBooking.transactionId}|${createdBooking.amount}`} />
                <div className="mt-2 text-xs font-mono text-center text-gray-500">{createdBooking.transactionId}</div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-1 text-xs"
                  onClick={() => handleCopy(createdBooking.transactionId)}
                  data-testid="button-copy-txn"
                >
                  <Copy className="h-3 w-3 mr-1" /> Copy Transaction ID
                </Button>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => { setShowQR(false); setShowReceipt(true); }}
                  data-testid="button-view-receipt"
                >
                  <QrCode className="h-4 w-4 mr-2" /> View Receipt
                </Button>
                <Button className="flex-1" onClick={() => setShowQR(false)} data-testid="button-done">
                  Done
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Receipt Modal */}
      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent className="max-w-lg overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="font-serif">Payment Receipt</DialogTitle>
          </DialogHeader>
          {createdBooking && <ReceiptView booking={createdBooking} />}
          <div className="flex gap-3 mt-4 no-print">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => window.print()}
              data-testid="button-print-receipt"
            >
              <Printer className="h-4 w-4 mr-2" /> Print Receipt
            </Button>
            <Button className="flex-1" onClick={() => setShowReceipt(false)} data-testid="button-close-receipt">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
