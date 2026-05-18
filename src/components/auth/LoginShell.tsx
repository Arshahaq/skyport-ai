import { ReactNode, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Plane, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Props {
  role: "passenger" | "authority" | "captain";
  title: string;
  tagline: string;
  accent: string;
  icon: ReactNode;
  demoEmail: string;
  demoPassword: string;
  redirectTo: string;
}

export default function LoginShell({
  role,
  title,
  tagline,
  accent,
  icon,
  demoEmail,
  demoPassword,
  redirectTo,
}: Props) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      // Mock auth — accepts demo or any non-empty values
      if (!email || !password) {
        toast.error("Please enter your credentials");
        setLoading(false);
        return;
      }
      const session = { role, email, signedInAt: Date.now() };
      try {
        if (typeof window !== "undefined") {
          window.localStorage.setItem("aerosync.session", JSON.stringify(session));
        }
      } catch {}
      toast.success(`Welcome, ${title.toLowerCase()}.`);
      // Portals not yet built — for now go home with a notice.
      // Replace with `navigate(redirectTo)` once portals ship.
      void redirectTo;
      navigate("/");
    }, 700);
  };

  const useDemo = () => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    toast.info("Demo credentials filled");
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className={`absolute inset-x-0 top-0 h-72 bg-gradient-to-b ${accent} opacity-60`} />

      <div className="relative">
        {/* Top bar */}
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Plane className="h-4 w-4 -rotate-45" />
            </div>
            <span className="text-sm font-semibold tracking-tight">AeroSync AI</span>
          </Link>
        </div>

        <div className="container mx-auto flex min-h-[calc(100vh-4rem)] items-center justify-center px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md"
          >
            <div className="rounded-2xl border border-border bg-card/95 p-8 shadow-elevated backdrop-blur">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <Badge variant="outline" className="mb-3 border-accent/40 bg-accent/5 text-xs">
                    {role.toUpperCase()} PORTAL
                  </Badge>
                  <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">{tagline}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/5 text-primary ring-1 ring-primary/10">
                  {icon}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email or Employee ID</Label>
                  <Input
                    id="email"
                    type="text"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={demoEmail}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPass ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((s) => !s)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                      aria-label={showPass ? "Hide password" : "Show password"}
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Authenticating…" : "Sign in"}
                </Button>
              </form>

              {/* Demo credentials card */}
              <div className="mt-6 rounded-xl border border-dashed border-border bg-muted/40 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    Demo credentials
                  </div>
                  <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={useDemo}>
                    Use demo
                  </Button>
                </div>
                <div className="mt-3 space-y-1.5 font-mono text-xs text-foreground/80">
                  <div><span className="text-muted-foreground">email:</span> {demoEmail}</div>
                  <div><span className="text-muted-foreground">pass: </span> {demoPassword}</div>
                </div>
              </div>

              <p className="mt-6 text-center text-xs text-muted-foreground">
                Portal dashboards arrive in the next build phase. Sign-in is mocked for the demo.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
