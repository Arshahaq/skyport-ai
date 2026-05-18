import DashboardShell from "@/components/dashboard/DashboardShell";
import AIChat from "@/components/ai/AIChat";

export default function AIOps() {
  return (
    <DashboardShell title="Operations AI Copilot" subtitle="Authority decision support · server-side AI"
      roleLabel="AUTHORITY" role="authority">
      <div className="mx-auto max-w-3xl">
        <AIChat
          role="authority"
          title="AOCC Copilot"
          subtitle="Slot allocation, delay cascade, weather impact"
          accent="navy"
          suggestions={[
            "What's the delay cascade risk for EK 565 holding 10 minutes?",
            "Recommend gate reassignment for AI 803.",
            "Summarise the next 60 minutes of RWY 09L traffic.",
            "Emergency procedure brief for medical assist at gate.",
          ]}
        />
      </div>
    </DashboardShell>
  );
}
