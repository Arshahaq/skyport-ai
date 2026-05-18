import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/context/AuthContext";

interface Props {
  allowedRoles: Role[];
  children: React.ReactNode;
}

export default function ProtectedRoute({ allowedRoles, children }: Props) {
  const { user, isAuthLoading } = useAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading session…
      </div>
    );
  }

  if (!user) {
    const target = `/login/${allowedRoles[0]}`;
    console.log("[Guard] decision", { status: "blocked", reason: "no-session", currentPath: location.pathname, allowedRoles, redirectTo: target });
    return <Navigate to={target} state={{ from: location }} replace />;
  }

  console.log("[Guard] role detection", { currentPath: location.pathname, detectedRole: user.role, allowedRoles });

  if (!allowedRoles.includes(user.role)) {
    const target = `/${user.role}/dashboard`;
    console.log("[Guard] decision", { status: "blocked", reason: "role-mismatch", currentPath: location.pathname, redirectTo: target });
    return <Navigate to={target} replace />;
  }

  console.log("[Guard] decision", { status: "allowed", currentPath: location.pathname, role: user.role });
  return <>{children}</>;
}
