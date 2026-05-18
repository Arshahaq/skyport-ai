import DashboardShell from "@/components/dashboard/DashboardShell";
import AIChat from "@/components/ai/AIChat";

export default function AIConcierge() {
  return (
    <DashboardShell title="AI Concierge" subtitle="Powered by AeroSync AI · server-side, multi-provider"
      roleLabel="PASSENGER" role="passenger">
      <div className="mx-auto max-w-3xl">
        <AIChat
          role="passenger"
          title="Passenger Concierge"
          subtitle="Flights, gates, baggage, terminal, services"
          suggestions={[
            "When does boarding start for EK 565?",
            "Which gate is my flight at?",
            "Where can I find a lounge in T2?",
            "Will rain affect my flight to Dubai?",
          ]}
        />
      </div>
    </DashboardShell>
  );
}
