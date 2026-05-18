import { Plane } from "lucide-react";
import LoginShell from "@/components/auth/LoginShell";

export default function CaptainLogin() {
  return (
    <LoginShell
      role="captain"
      title="Captain Portal"
      tagline="Pre-flight intelligence and in-air safety."
      accent="from-cyan-200/40 to-transparent"
      icon={<Plane className="h-5 w-5 -rotate-45" />}
      demoEmail="capt.nair@aerosync.ai"
      demoPassword="captain123"
      redirectTo="/captain/dashboard"
    />
  );
}
