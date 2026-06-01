import { useState, useRef } from "react";
import { useBookings } from "@/hooks/use-bookings";
import { Booking, PaymentStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { format, parseISO } from "date-fns";
import {
  Search, CheckCircle2, XCircle, Clock, User, Mail, Phone,
  Building2, Calendar, CreditCard, Upload, ShieldCheck, AlertTriangle, Terminal
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type SimulatedStatus = "success" | "pending" | "failed" | null;

interface SimulatedResponse {
  status: string;
  transactionId: string;
  amount?: number;
  timestamp?: string;
  message: string;
  errorCode?: string;
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  if (status === "verified") return <Badge className="bg-chart-1/15 text-chart-1 border border-chart-1/30 font-medium">Verified</Badge>;
  if (status === "failed") return <Badge className="bg-destructive/15 text-destructive border border-destructive/30 font-medium">Failed</Badge>;
  return <Badge className="bg-chart-3/15 text-chart-3 border border-chart-3/30 font-medium">Pending</Badge>;
}

function BookingDetailCard({ booking }: { booking: Booking }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-muted-foreground uppercase tracking-wide">Booking ID</div>
          <div className="font-mono font-bold text-primary text-lg">{booking.id}</div>
        </div>
        <StatusBadge status={booking.paymentStatus} />
      </div>

      <Separator />

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="flex items-start gap-2">
          <User className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <div className="text-xs text-muted-foreground">Guest Name</div>
            <div className="font-medium">{booking.guestName}</div>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <div className="text-xs text-muted-foreground">Email</div>
            <div className="font-medium break-all">{booking.guestEmail}</div>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <div className="text-xs text-muted-foreground">Phone</div>
            <div className="font-medium">{booking.guestPhone}</div>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <div className="text-xs text-muted-foreground">Room</div>
            <div className="font-medium">{booking.roomType} #{booking.roomNumber}</div>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <div className="text-xs text-muted-foreground">Check-in</div>
            <div className="font-medium">{format(parseISO(booking.checkIn), "MMM d, yyyy")}</div>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <div className="text-xs text-muted-foreground">Check-out</div>
            <div className="font-medium">{format(parseISO(booking.checkOut), "MMM d, yyyy")}</div>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <CreditCard className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <div className="text-xs text-muted-foreground">Payment Method</div>
            <div className="font-medium capitalize">{booking.paymentMethod.replace("_", " ")}</div>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <CreditCard className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <div className="text-xs text-muted-foreground">Amount</div>
            <div className="font-bold text-lg">${booking.amount.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div className="bg-muted rounded p-3">
        <div className="text-xs text-muted-foreground">Transaction ID</div>
        <div className="font-mono font-medium">{booking.transactionId}</div>
      </div>

      {booking.paymentStatus === "verified" && booking.verifiedBy && (
        <div className="bg-chart-1/10 border border-chart-1/20 rounded p-3 text-sm">
          <div className="flex items-center gap-1.5 text-chart-1 font-medium mb-1">
            <ShieldCheck className="h-4 w-4" /> Verified
          </div>
          <div className="text-muted-foreground text-xs">
            By <span className="font-medium text-foreground">{booking.verifiedBy}</span>
            {booking.verifiedAt && <> on {format(parseISO(booking.verifiedAt), "MMM d, yyyy 'at' h:mm a")}</>}
          </div>
        </div>
      )}

      {booking.paymentScreenshot && (
        <div>
          <div className="text-xs text-muted-foreground mb-1">Payment Screenshot</div>
          <img
            src={booking.paymentScreenshot}
            alt="Payment screenshot"
            className="w-full max-h-48 object-contain rounded border"
            data-testid="img-payment-screenshot"
          />
        </div>
      )}
    </div>
  );
}

function SimulatePanel({ transactionId }: { transactionId: string }) {
  const [response, setResponse] = useState<SimulatedResponse | null>(null);
  const [simStatus, setSimStatus] = useState<SimulatedStatus>(null);

  function simulate(status: SimulatedStatus) {
    setSimStatus(status);
    const now = new Date().toISOString();
    if (status === "success") {
      setResponse({
        status: "success",
        transactionId: transactionId || "TXN-DEMO12345",
        amount: 499.00,
        timestamp: now,
        message: "Payment confirmed successfully.",
      });
    } else if (status === "pending") {
      setResponse({
        status: "pending",
        transactionId: transactionId || "TXN-DEMO12345",
        timestamp: now,
        message: "Payment is being processed. Please wait.",
      });
    } else if (status === "failed") {
      setResponse({
        status: "failed",
        transactionId: transactionId || "TXN-DEMO12345",
        timestamp: now,
        errorCode: "INSUFFICIENT_FUNDS",
        message: "Payment declined. Insufficient funds.",
      });
    }
  }

  const statusColors: Record<string, string> = {
    success: "text-green-400",
    pending: "text-yellow-400",
    failed: "text-red-400",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Terminal className="h-4 w-4" /> Simulate Payment API
        </CardTitle>
        <CardDescription>Test payment gateway responses without a live transaction.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            className="border-green-500/40 text-green-600 hover:bg-green-500/10"
            onClick={() => simulate("success")}
            data-testid="button-simulate-success"
          >
            <CheckCircle2 className="h-4 w-4 mr-1.5" /> Simulate Success
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-yellow-500/40 text-yellow-600 hover:bg-yellow-500/10"
            onClick={() => simulate("pending")}
            data-testid="button-simulate-pending"
          >
            <Clock className="h-4 w-4 mr-1.5" /> Simulate Pending
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-red-500/40 text-red-600 hover:bg-red-500/10"
            onClick={() => simulate("failed")}
            data-testid="button-simulate-failed"
          >
            <XCircle className="h-4 w-4 mr-1.5" /> Simulate Failed
          </Button>
        </div>

        {response && (
          <div className="bg-[#0d1117] rounded-lg p-4 font-mono text-xs text-gray-300 border border-gray-700">
            <div className="text-gray-500 mb-2 text-[11px] flex items-center gap-2">
              <span className="text-green-500">●</span> API Response
              <span className="ml-auto">{format(new Date(response.timestamp ?? new Date()), "HH:mm:ss")}</span>
            </div>
            <div>
              <span className="text-gray-500">{"{"}</span>
              <div className="pl-4 space-y-0.5">
                <div>
                  <span className="text-blue-400">"status"</span>
                  <span className="text-gray-500">: </span>
                  <span className={statusColors[response.status] ?? "text-white"}>"{response.status}"</span>
                  <span className="text-gray-500">,</span>
                </div>
                <div>
                  <span className="text-blue-400">"transactionId"</span>
                  <span className="text-gray-500">: </span>
                  <span className="text-yellow-300">"{response.transactionId}"</span>
                  <span className="text-gray-500">,</span>
                </div>
                {response.amount !== undefined && (
                  <div>
                    <span className="text-blue-400">"amount"</span>
                    <span className="text-gray-500">: </span>
                    <span className="text-purple-400">{response.amount}</span>
                    <span className="text-gray-500">,</span>
                  </div>
                )}
                {response.errorCode && (
                  <div>
                    <span className="text-blue-400">"errorCode"</span>
                    <span className="text-gray-500">: </span>
                    <span className="text-red-400">"{response.errorCode}"</span>
                    <span className="text-gray-500">,</span>
                  </div>
                )}
                <div>
                  <span className="text-blue-400">"message"</span>
                  <span className="text-gray-500">: </span>
                  <span className="text-green-300">"{response.message}"</span>
                  <span className="text-gray-500">,</span>
                </div>
                <div>
                  <span className="text-blue-400">"timestamp"</span>
                  <span className="text-gray-500">: </span>
                  <span className="text-gray-400">"{response.timestamp}"</span>
                </div>
              </div>
              <span className="text-gray-500">{"}"}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Verification() {
  const { getBookingByTransactionId, updateBookingStatus, bookings } = useBookings();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [foundBooking, setFoundBooking] = useState<Booking | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [staffDialogOpen, setStaffDialogOpen] = useState(false);
  const [staffName, setStaffName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);

  function handleSearch() {
    const trimmed = query.trim();
    if (!trimmed) return;
    const booking = getBookingByTransactionId(trimmed);
    if (booking) {
      setFoundBooking(booking);
      setNotFound(false);
      setScreenshotPreview(booking.paymentScreenshot ?? null);
    } else {
      setFoundBooking(null);
      setNotFound(true);
    }
  }

  function handleVerify() {
    if (!foundBooking) return;
    setStaffDialogOpen(true);
  }

  function confirmVerify() {
    if (!foundBooking) return;
    updateBookingStatus(foundBooking.transactionId, "verified", staffName, screenshotPreview ?? undefined);
    setFoundBooking({ ...foundBooking, paymentStatus: "verified", verifiedBy: staffName, verifiedAt: new Date().toISOString() });
    setStaffDialogOpen(false);
    setStaffName("");
    toast({ title: "Payment Verified", description: `Booking ${foundBooking.id} marked as verified.` });
  }

  function handleFail() {
    if (!foundBooking) return;
    updateBookingStatus(foundBooking.transactionId, "failed");
    setFoundBooking({ ...foundBooking, paymentStatus: "failed" });
    toast({ title: "Payment Failed", description: `Booking ${foundBooking.id} marked as failed.`, variant: "destructive" });
  }

  function handleScreenshotUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setScreenshotPreview(result);
      if (foundBooking) {
        updateBookingStatus(foundBooking.transactionId, foundBooking.paymentStatus, foundBooking.verifiedBy, result);
      }
      toast({ title: "Screenshot uploaded" });
    };
    reader.readAsDataURL(file);
  }

  const pendingBookings = bookings.filter(b => b.paymentStatus === "pending");

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold tracking-tight">Verification Center</h1>
        <p className="text-muted-foreground mt-1">Look up bookings by Transaction ID and verify or reject payments.</p>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Look Up Transaction</CardTitle>
          <CardDescription>Enter the Transaction ID provided by the guest to locate their booking.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              placeholder="e.g. TXN-A1B2C3D4E5"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="font-mono"
              data-testid="input-transaction-id"
            />
            <Button onClick={handleSearch} data-testid="button-search-txn">
              <Search className="h-4 w-4 mr-2" /> Search
            </Button>
          </div>

          {notFound && (
            <div className="mt-4 flex items-center gap-2 text-destructive text-sm bg-destructive/10 border border-destructive/20 rounded p-3">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              No booking found with Transaction ID <span className="font-mono font-medium ml-1">"{query}"</span>.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Booking Detail + Actions */}
      {foundBooking && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Booking Details</CardTitle>
            </CardHeader>
            <CardContent>
              <BookingDetailCard booking={foundBooking} />
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full bg-chart-1 hover:bg-chart-1/90 text-chart-1-foreground"
                  onClick={handleVerify}
                  disabled={foundBooking.paymentStatus === "verified"}
                  data-testid="button-mark-verified"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  {foundBooking.paymentStatus === "verified" ? "Already Verified" : "Mark as Verified"}
                </Button>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={handleFail}
                  disabled={foundBooking.paymentStatus === "failed"}
                  data-testid="button-mark-failed"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  {foundBooking.paymentStatus === "failed" ? "Already Failed" : "Mark as Failed"}
                </Button>
                <Separator />
                <div>
                  <Label className="text-xs text-muted-foreground mb-2 block">Upload Payment Screenshot</Label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleScreenshotUpload}
                    data-testid="input-screenshot-upload"
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="button-upload-screenshot"
                  >
                    <Upload className="h-4 w-4 mr-2" /> Upload Screenshot
                  </Button>
                  {screenshotPreview && (
                    <img
                      src={screenshotPreview}
                      alt="Uploaded screenshot"
                      className="mt-2 w-full max-h-32 object-contain rounded border"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Simulate Panel */}
      <SimulatePanel transactionId={foundBooking?.transactionId ?? ""} />

      {/* Pending Bookings */}
      {pendingBookings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-chart-3" />
              Pending Verifications ({pendingBookings.length})
            </CardTitle>
            <CardDescription>Click any Transaction ID to load it for verification.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pendingBookings.map(b => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-3 rounded border hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => { setQuery(b.transactionId); setFoundBooking(b); setNotFound(false); setScreenshotPreview(b.paymentScreenshot ?? null); }}
                  data-testid={`row-pending-${b.id}`}
                >
                  <div>
                    <div className="font-medium text-sm">{b.guestName}</div>
                    <div className="text-xs text-muted-foreground font-mono">{b.transactionId}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">${b.amount.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">{b.roomType}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Staff Name Dialog */}
      <Dialog open={staffDialogOpen} onOpenChange={setStaffDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif">Confirm Verification</DialogTitle>
            <DialogDescription>Enter your name to confirm this payment as verified.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="staff-name">Staff Name</Label>
              <Input
                id="staff-name"
                placeholder="e.g. James Manager"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && staffName.trim() && confirmVerify()}
                className="mt-1"
                data-testid="input-staff-name"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setStaffDialogOpen(false)}>Cancel</Button>
              <Button
                className="flex-1 bg-chart-1 hover:bg-chart-1/90"
                disabled={!staffName.trim()}
                onClick={confirmVerify}
                data-testid="button-confirm-verify"
              >
                Confirm Verified
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
