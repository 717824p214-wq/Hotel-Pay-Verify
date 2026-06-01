import { useState } from "react";
import { useBookings } from "@/hooks/use-bookings";
import { Booking, PaymentStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { format, parseISO } from "date-fns";
import {
  Search, ChevronDown, ChevronUp, ChevronsUpDown, User,
  Mail, Phone, Building2, Calendar, CreditCard, ShieldCheck, Printer
} from "lucide-react";

type SortKey = "createdAt" | "guestName" | "amount" | "paymentStatus";
type SortDir = "asc" | "desc";

function StatusBadge({ status }: { status: PaymentStatus }) {
  if (status === "verified") return <Badge className="bg-chart-1/15 text-chart-1 border border-chart-1/30">Verified</Badge>;
  if (status === "failed") return <Badge className="bg-destructive/15 text-destructive border border-destructive/30">Failed</Badge>;
  return <Badge className="bg-chart-3/15 text-chart-3 border border-chart-3/30">Pending</Badge>;
}

function PaymentMethodLabel({ method }: { method: string }) {
  const labels: Record<string, string> = { qr: "QR Code", bank_transfer: "Bank Transfer", cash: "Cash" };
  return <span>{labels[method] ?? method}</span>;
}

function BookingDrawer({ booking, open, onClose }: { booking: Booking | null; open: boolean; onClose: () => void }) {
  if (!booking) return null;
  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-serif">Booking Details</SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-wide">Booking ID</div>
              <div className="font-mono font-bold text-primary text-xl">{booking.id}</div>
            </div>
            <StatusBadge status={booking.paymentStatus} />
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <InfoRow icon={<User className="h-4 w-4" />} label="Guest" value={booking.guestName} />
            <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={booking.guestEmail} />
            <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={booking.guestPhone} />
            <InfoRow icon={<Building2 className="h-4 w-4" />} label="Room" value={`${booking.roomType} #${booking.roomNumber}`} />
            <InfoRow icon={<Calendar className="h-4 w-4" />} label="Check-in" value={format(parseISO(booking.checkIn), "MMM d, yyyy")} />
            <InfoRow icon={<Calendar className="h-4 w-4" />} label="Check-out" value={format(parseISO(booking.checkOut), "MMM d, yyyy")} />
            <InfoRow icon={<CreditCard className="h-4 w-4" />} label="Method" value={<PaymentMethodLabel method={booking.paymentMethod} />} />
            <InfoRow icon={<CreditCard className="h-4 w-4" />} label="Amount" value={<span className="font-bold text-base">${booking.amount.toLocaleString()}</span>} />
          </div>

          <Separator />

          <div className="space-y-2 text-sm">
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Payment Reference</div>
            <div className="bg-muted rounded p-3 font-mono text-xs">{booking.transactionId}</div>
            <div className="text-xs text-muted-foreground">Receipt: <span className="font-mono">{booking.receiptNumber}</span></div>
          </div>

          {booking.paymentStatus === "verified" && booking.verifiedBy && (
            <div className="bg-chart-1/10 border border-chart-1/20 rounded p-3 text-sm">
              <div className="flex items-center gap-1.5 text-chart-1 font-medium mb-1">
                <ShieldCheck className="h-4 w-4" /> Payment Verified
              </div>
              <div className="text-muted-foreground text-xs">
                By <span className="font-medium text-foreground">{booking.verifiedBy}</span>
                {booking.verifiedAt && <> on {format(parseISO(booking.verifiedAt), "MMM d, yyyy 'at' h:mm a")}</>}
              </div>
            </div>
          )}

          {booking.specialRequests && (
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Special Requests</div>
              <p className="text-sm bg-muted rounded p-3">{booking.specialRequests}</p>
            </div>
          )}

          {booking.paymentScreenshot && (
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Payment Screenshot</div>
              <img src={booking.paymentScreenshot} alt="Payment proof" className="w-full rounded border max-h-56 object-contain" />
            </div>
          )}

          <Separator />

          <div className="text-xs text-muted-foreground">
            Booking created on {format(parseISO(booking.createdAt), "MMMM d, yyyy 'at' h:mm a")}
          </div>

          <Button variant="outline" className="w-full no-print" onClick={() => window.print()} data-testid="button-print-booking">
            <Printer className="h-4 w-4 mr-2" /> Print Booking Details
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-muted-foreground mt-0.5">{icon}</span>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-medium">{value}</div>
      </div>
    </div>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground ml-1" />;
  return dir === "asc"
    ? <ChevronUp className="h-3.5 w-3.5 ml-1" />
    : <ChevronDown className="h-3.5 w-3.5 ml-1" />;
}

export default function Bookings() {
  const { bookings, isLoaded } = useBookings();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!isLoaded) return null;

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const filtered = bookings
    .filter(b => {
      if (statusFilter !== "all" && b.paymentStatus !== statusFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          b.guestName.toLowerCase().includes(q) ||
          b.id.toLowerCase().includes(q) ||
          b.transactionId.toLowerCase().includes(q) ||
          b.guestEmail.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      let valA: string | number = a[sortKey] as string | number;
      let valB: string | number = b[sortKey] as string | number;
      if (sortKey === "amount") {
        valA = a.amount;
        valB = b.amount;
      } else if (sortKey === "createdAt") {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      }
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  function openDrawer(booking: Booking) {
    setSelectedBooking(booking);
    setDrawerOpen(true);
  }

  const cols: { key: SortKey; label: string; className?: string }[] = [
    { key: "guestName", label: "Guest" },
    { key: "createdAt", label: "Date", className: "hidden md:table-cell" },
    { key: "paymentStatus", label: "Status" },
    { key: "amount", label: "Amount", className: "text-right" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold tracking-tight">All Bookings</h1>
        <p className="text-muted-foreground mt-1">Browse, search, and filter all hotel bookings.</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, booking ID, or transaction..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-bookings"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as PaymentStatus | "all")}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total", count: bookings.length, color: "" },
          { label: "Pending", count: bookings.filter(b => b.paymentStatus === "pending").length, color: "text-chart-3" },
          { label: "Verified", count: bookings.filter(b => b.paymentStatus === "verified").length, color: "text-chart-1" },
          { label: "Failed", count: bookings.filter(b => b.paymentStatus === "failed").length, color: "text-destructive" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <div className="text-xs text-muted-foreground">{s.label}</div>
            <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {filtered.length} booking{filtered.length !== 1 ? "s" : ""} found
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  {cols.map(col => (
                    <th
                      key={col.key}
                      className={`px-4 py-3 font-medium text-muted-foreground text-left cursor-pointer select-none hover:text-foreground transition-colors ${col.className ?? ""} ${col.key === "amount" ? "text-right" : ""}`}
                      onClick={() => handleSort(col.key)}
                      data-testid={`th-${col.key}`}
                    >
                      <span className="flex items-center gap-1 w-fit ml-auto">
                        {col.label}
                        <SortIcon active={sortKey === col.key} dir={sortDir} />
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden lg:table-cell">Room</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-muted-foreground">
                      No bookings match your search criteria.
                    </td>
                  </tr>
                ) : filtered.map(booking => (
                  <tr
                    key={booking.id}
                    className="border-b last:border-0 hover:bg-muted/30 cursor-pointer transition-colors"
                    onClick={() => openDrawer(booking)}
                    data-testid={`row-booking-${booking.id}`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium">{booking.guestName}</div>
                      <div className="text-xs text-muted-foreground font-mono">{booking.id}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                      {format(parseISO(booking.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={booking.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">${booking.amount.toLocaleString()}</td>
                    <td className="px-4 py-3 text-muted-foreground text-right hidden lg:table-cell">{booking.roomType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <BookingDrawer
        booking={selectedBooking}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
