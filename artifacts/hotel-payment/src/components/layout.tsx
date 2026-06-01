import { Link, useLocation } from "wouter";
import { Hotel, LayoutDashboard, PlusCircle, ShieldCheck, List, BarChart3 } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/new-booking", label: "New Booking", icon: PlusCircle },
    { href: "/verification", label: "Verification Center", icon: ShieldCheck },
    { href: "/bookings", label: "All Bookings", icon: List },
    { href: "/reports", label: "Reports", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex bg-background w-full">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-sidebar text-sidebar-foreground hidden md:flex flex-col no-print">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border bg-sidebar-primary text-sidebar-primary-foreground font-serif">
          <Hotel className="mr-3 h-5 w-5" />
          <span className="font-bold text-lg tracking-wide">The Grand Replit</span>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  }`}
                >
                  <Icon className={`mr-3 h-5 w-5 ${isActive ? "text-sidebar-primary" : "text-sidebar-foreground/50"}`} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-sidebar-border text-xs text-sidebar-foreground/50">
          <p>Logged in as</p>
          <p className="font-medium text-sidebar-foreground">Front Desk Admin</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen w-full">
        {/* Mobile Header */}
        <header className="h-16 border-b bg-sidebar-primary text-sidebar-primary-foreground flex items-center px-4 md:hidden no-print">
          <Hotel className="mr-3 h-5 w-5" />
          <span className="font-serif font-bold tracking-wide">The Grand Replit</span>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-6 md:p-8 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
