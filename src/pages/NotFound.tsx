import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <div className="text-7xl font-semibold tracking-tight text-primary">404</div>
        <h1 className="mt-3 text-xl font-semibold">Off the flight plan</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been re-routed.
        </p>
        <Button asChild className="mt-6">
          <Link to="/">Return to tower</Link>
        </Button>
      </div>
    </div>
  );
}
