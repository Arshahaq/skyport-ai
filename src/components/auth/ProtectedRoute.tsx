import { Navigate, useLocation } from "react-router-dom";
import { useAuth, Role } from "@/context/AuthContext";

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
    console.log("[Guard] no user, redirect →", target);
    return <Navigate to={target} state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const target = `/${user.role}/dashboard`;
    console.log("[Guard] role mismatch, redirect →", target);
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}
