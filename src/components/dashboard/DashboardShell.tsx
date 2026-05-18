import { ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/context/AuthContext";
import { getPortalNavItems } from "@/lib/portalRoutes";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  subtitle: string;
  roleLabel: string;
  role: Role;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export default function DashboardShell({ title, subtitle, roleLabel, role, rightSlot, children }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = getPortalNavItems(role);

  const handleLogout = () => { logout(); navigate("/", { replace: true }); };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/85 backdrop-blur">
        <div className="container mx-auto flex h-14 items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow">
              <Plane className="h-4 w-4 -rotate-45" />
            </div>
            <span className="text-sm font-semibold tracking-tight">AeroSync AI</span>
            <Badge variant="outline" className="ml-2 text-[10px] font-mono">{roleLabel}</Badge>
            <span className="ml-2 hidden font-mono text-[10px] text-muted-foreground md:inline">BLR · VOBL</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">{user?.email}</span>
            <Button size="sm" variant="outline" onClick={handleLogout}>
              <LogOut className="mr-1.5 h-3.5 w-3.5" /> Log out
            </Button>
          </div>
        </div>
        <nav className="border-t border-border bg-card/60">
          <div className="container mx-auto flex gap-1 overflow-x-auto px-6 py-2">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path.endsWith("/dashboard")}
                className={({ isActive }) =>
                  cn(
                    "shrink-0 rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/10 hover:text-foreground",
                    isActive && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {rightSlot}
        </div>
        {children}
      </main>
    </div>
  );
}
