import { useBookings } from "@/hooks/use-bookings";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { format, parseISO, subMonths, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import { TrendingUp, DollarSign, Calendar, CheckCircle2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

const COLORS = {
  verified: "hsl(43, 74%, 49%)",
  pending: "hsl(215, 16%, 47%)",
  failed: "hsl(0, 84%, 60%)",
  qr: "hsl(222, 47%, 30%)",
  bank_transfer: "hsl(43, 74%, 49%)",
  cash: "hsl(160, 60%, 45%)",
};

export default function Reports() {
  const { bookings, isLoaded } = useBookings();

  if (!isLoaded) return null;

  const now = new Date();

  // Monthly revenue for last 6 months
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = subMonths(now, 5 - i);
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    const monthBookings = bookings.filter(b =>
      isWithinInterval(parseISO(b.createdAt), { start, end })
    );
    const revenue = monthBookings
      .filter(b => b.paymentStatus === "verified")
      .reduce((sum, b) => sum + b.amount, 0);
    const total = monthBookings.length;
    return {
      month: format(date, "MMM"),
      revenue,
      bookings: total,
    };
  });

  // Payment status distribution
  const verifiedCount = bookings.filter(b => b.paymentStatus === "verified").length;
  const pendingCount = bookings.filter(b => b.paymentStatus === "pending").length;
  const failedCount = bookings.filter(b => b.paymentStatus === "failed").length;
  const statusData = [
    { name: "Verified", value: verifiedCount, color: COLORS.verified },
    { name: "Pending", value: pendingCount, color: COLORS.pending },
    { name: "Failed", value: failedCount, color: COLORS.failed },
  ].filter(d => d.value > 0);

  // Payment method distribution
  const qrCount = bookings.filter(b => b.paymentMethod === "qr").length;
  const bankCount = bookings.filter(b => b.paymentMethod === "bank_transfer").length;
  const cashCount = bookings.filter(b => b.paymentMethod === "cash").length;
  const methodData = [
    { name: "QR Code", value: qrCount, color: COLORS.qr },
    { name: "Bank Transfer", value: bankCount, color: COLORS.bank_transfer },
    { name: "Cash", value: cashCount, color: COLORS.cash },
  ].filter(d => d.value > 0);

  const totalRevenue = bookings.filter(b => b.paymentStatus === "verified").reduce((s, b) => s + b.amount, 0);
  const thisMonthBookings = bookings.filter(b => {
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    return isWithinInterval(parseISO(b.createdAt), { start, end });
  });
  const verifiedRate = bookings.length > 0 ? Math.round((verifiedCount / bookings.length) * 100) : 0;
  const avgAmount = bookings.length > 0 ? Math.round(totalRevenue / Math.max(verifiedCount, 1)) : 0;

  const customTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number }[]; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded shadow-lg p-3 text-sm">
          <div className="font-medium mb-1">{label}</div>
          {payload.map(p => (
            <div key={p.name} className="text-muted-foreground">
              {p.name}: <span className="font-semibold text-foreground">
                {p.name === "Revenue" ? `$${p.value.toLocaleString()}` : p.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground mt-1">Financial summaries, trends, and payment analytics.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()} className="no-print" data-testid="button-print-reports">
          <Printer className="h-4 w-4 mr-2" /> Print Report
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">${totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Verified payments only</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisMonthBookings.length}</div>
            <p className="text-xs text-muted-foreground">New bookings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verified Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-1">{verifiedRate}%</div>
            <p className="text-xs text-muted-foreground">{verifiedCount} of {bookings.length} bookings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Booking Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${avgAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Per verified payment</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Revenue (Last 6 Months)</CardTitle>
          <CardDescription>Verified payment revenue by month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `$${v}`} />
                <RechartsTooltip content={customTooltip as unknown as React.FC} />
                <Bar dataKey="revenue" name="Revenue" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Pie Charts Row */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Payment Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value, name) => [`${value} bookings`, name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-2">
              {statusData.map(entry => (
                <div key={entry.name} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name} ({entry.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={methodData} cx="50%" cy="50%" outerRadius={85} paddingAngle={3} dataKey="value">
                    {methodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value, name) => [`${value} bookings`, name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-2">
              {methodData.map(entry => (
                <div key={entry.name} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name} ({entry.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Transactions</CardTitle>
          <CardDescription>Complete record of all payment transactions</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Booking ID</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Guest</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Date</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Method</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Amount</th>
                </tr>
              </thead>
              <tbody>
                {[...bookings]
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map(booking => (
                    <tr key={booking.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors" data-testid={`row-report-${booking.id}`}>
                      <td className="px-4 py-3 font-mono text-xs">
                        <div className="font-semibold text-primary">{booking.id}</div>
                        <div className="text-muted-foreground">{booking.receiptNumber}</div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <div className="font-medium">{booking.guestName}</div>
                        <div className="text-xs text-muted-foreground">{booking.roomType}</div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell text-xs">
                        {format(parseISO(booking.createdAt), "MMM d, yyyy")}
                      </td>
                      <td className="px-4 py-3 text-xs capitalize">
                        {booking.paymentMethod.replace("_", " ")}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={
                            booking.paymentStatus === "verified"
                              ? "border-chart-1/30 text-chart-1 bg-chart-1/10"
                              : booking.paymentStatus === "failed"
                                ? "border-destructive/30 text-destructive bg-destructive/10"
                                : "border-chart-3/30 text-chart-3 bg-chart-3/10"
                          }
                        >
                          {booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        ${booking.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
              </tbody>
              <tfoot>
                <tr className="border-t bg-muted/30">
                  <td colSpan={5} className="px-4 py-3 font-semibold text-sm">Total Verified Revenue</td>
                  <td className="px-4 py-3 text-right font-bold text-primary">${totalRevenue.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      <Separator />

      <p className="text-xs text-muted-foreground text-center">
        Report generated on {format(now, "MMMM d, yyyy 'at' h:mm a")} — The Grand Replit Hotel Management System
      </p>
    </div>
  );
}
