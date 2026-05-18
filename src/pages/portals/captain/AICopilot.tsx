import DashboardShell from "@/components/dashboard/DashboardShell";
import AIChat from "@/components/ai/AIChat";

export default function AICopilot() {
  return (
    <DashboardShell title="Flight-deck AI Copilot" subtitle="Pre-flight decision support · server-side AI"
      roleLabel="CAPTAIN" role="captain">
      <div className="mx-auto max-w-3xl">
        <AIChat
          role="captain"
          title="AI Copilot"
          subtitle="METAR/TAF, NOTAM, performance, SOPs"
          accent="navy"
          suggestions={[
            "Brief me on VOBL METAR and crosswind for RWY 09L.",
            "Any active bird-hazard NOTAM I should know about?",
            "Suggested takeoff thrust setting for current OAT and ZFW.",
            "Summarise the en-route weather to OMDB.",
          ]}
        />
      </div>
    </DashboardShell>
  );
}
