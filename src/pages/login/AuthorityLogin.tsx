import { TowerControl } from "lucide-react";
import LoginShell from "@/components/auth/LoginShell";

export default function AuthorityLogin() {
  return (
    <LoginShell
      role="authority"
      title="Operations Portal"
      tagline="Command center for airfield operations."
      accent="from-indigo-200/40 to-transparent"
      icon={<TowerControl className="h-5 w-5" />}
      demoEmail="ops.controller@aerosync.ai"
      demoPassword="authority123"
      redirectTo="/authority/dashboard"
    />
  );
}
