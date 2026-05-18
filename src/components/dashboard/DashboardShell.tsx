import { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";

interface Props {
  title: string;
  subtitle: string;
  roleLabel: string;
  children: ReactNode;
}

export default function DashboardShell({ title, subtitle, roleLabel, children }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Plane className="h-4 w-4 -rotate-45" />
            </div>
            <span className="text-sm font-semibold tracking-tight">AeroSync AI</span>
            <Badge variant="outline" className="ml-2 text-[10px]">{roleLabel}</Badge>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">{user?.email}</span>
            <Button size="sm" variant="outline" onClick={handleLogout}>
              <LogOut className="mr-1.5 h-3.5 w-3.5" /> Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </main>
    </div>
  );
}
