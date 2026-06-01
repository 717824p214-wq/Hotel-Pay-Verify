import { useBookings } from "@/hooks/use-bookings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import { ArrowRight, Hotel, DollarSign, Clock, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { bookings, isLoaded } = useBookings();

  if (!isLoaded) return null;

  const totalRevenue = bookings.reduce((sum, b) => b.paymentStatus === 'verified' ? sum + b.amount : sum, 0);
  const pendingCount = bookings.filter(b => b.paymentStatus === 'pending').length;
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const verifiedToday = bookings.filter(b => 
    b.paymentStatus === 'verified' && 
    b.verifiedAt && b.verifiedAt.startsWith(today)
  ).length;

  // Status distribution for chart
  const statusData = [
    { name: 'Verified', value: bookings.filter(b => b.paymentStatus === 'verified').length, color: 'hsl(var(--chart-1))' },
    { name: 'Pending', value: pendingCount, color: 'hsl(var(--chart-3))' },
    { name: 'Failed', value: bookings.filter(b => b.paymentStatus === 'failed').length, color: 'hsl(var(--destructive))' }
  ].filter(d => d.value > 0);

  const recentBookings = [...bookings].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of today's hotel operations and payment statuses.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/new-booking">
            <button className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors">
              New Booking
            </button>
          </Link>
          <Link href="/verification">
            <button className="bg-sidebar text-sidebar-foreground hover:bg-sidebar/90 h-10 px-4 py-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors">
              Verify Payment
            </button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Verified Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All time verified payments</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
            <Clock className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">Requires staff attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verified Today</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{verifiedToday}</div>
            <p className="text-xs text-muted-foreground">Payments confirmed today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Hotel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bookings.length}</div>
            <p className="text-xs text-muted-foreground">Active records in system</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center">
                  <div className="space-y-1 flex-1">
                    <p className="text-sm font-medium leading-none">{booking.guestName}</p>
                    <p className="text-sm text-muted-foreground">
                      {booking.roomType} • {format(parseISO(booking.checkIn), 'MMM d')} - {format(parseISO(booking.checkOut), 'MMM d')}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="font-medium">${booking.amount}</div>
                    <Badge variant="outline" className={
                      booking.paymentStatus === 'verified' ? 'border-chart-1 text-chart-1' :
                      booking.paymentStatus === 'pending' ? 'border-chart-3 text-chart-3' :
                      'border-destructive text-destructive'
                    }>
                      {booking.paymentStatus.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <Link href="/bookings">
                <span className="text-sm text-primary hover:underline flex items-center cursor-pointer">
                  View all bookings <ArrowRight className="ml-1 h-4 w-4" />
                </span>
              </Link>
            </div>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Payment Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center pb-0">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value) => [`${value} Bookings`, 'Count']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
          <div className="flex justify-center gap-4 pb-6">
            {statusData.map(entry => (
              <div key={entry.name} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
