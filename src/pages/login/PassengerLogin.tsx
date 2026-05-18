import { Users } from "lucide-react";
import LoginShell from "@/components/auth/LoginShell";

export default function PassengerLogin() {
  return (
    <LoginShell
      role="passenger"
      title="Passenger Portal"
      tagline="Your journey, intelligently orchestrated."
      accent="from-sky-200/40 to-transparent"
      icon={<Users className="h-5 w-5" />}
      demoEmail="demo.passenger@aerosync.ai"
      demoPassword="passenger123"
      redirectTo="/passenger/dashboard"
    />
  );
}
