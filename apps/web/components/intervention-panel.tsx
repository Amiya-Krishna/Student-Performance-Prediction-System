import { PredictionData, StudentPayload } from "@/lib/types";

type InterventionPanelProps = {
  student: StudentPayload | null;
  prediction: PredictionData | null;
};

export function InterventionPanel({ student, prediction }: InterventionPanelProps) {
  const interventions = student ? buildInterventions(student, prediction) : [];

  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-panel">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Support Actions</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-950">Intervention Suggestion Panel</h3>
        </div>
      </div>

      {interventions.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
          Run a prediction to surface tailored intervention recommendations.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {interventions.map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.badgeClass}`}>
                  {item.badge}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function buildInterventions(student: StudentPayload, prediction: PredictionData | null) {
  const interventions: Array<{
    title: string;
    badge: string;
    badgeClass: string;
    description: string;
  }> = [];

  if (student.attendance_rate < 75) {
    interventions.push({
      title: "Attendance Plan",
      badge: "Urgent",
      badgeClass: "bg-rose-100 text-rose-700",
      description:
        "Set a weekly attendance target, create advisor check-ins, and alert instructors when absence patterns continue."
    });
  }

  if (
    student.quiz_average < 60 ||
    student.assignment_average < 60 ||
    student.midterm_score < 60
  ) {
    interventions.push({
      title: "Revision Plan",
      badge: "Academic",
      badgeClass: "bg-amber-100 text-amber-700",
      description:
        "Assign focused revision modules, practice quizzes, and subject tutoring for the lowest-performing assessment areas."
    });
  }

  if (student.lms_activity_score < 45 || student.engagement_score < 50) {
    interventions.push({
      title: "Engagement Plan",
      badge: "Behavioral",
      badgeClass: "bg-sky-100 text-sky-700",
      description:
        "Introduce LMS nudges, participation milestones, and faculty outreach to increase weekly learning activity."
    });
  }

  if (prediction && !prediction.at_risk && interventions.length === 0) {
    interventions.push({
      title: "Maintain Momentum",
      badge: "Stable",
      badgeClass: "bg-emerald-100 text-emerald-700",
      description:
        "Performance looks healthy. Keep reinforcing consistent attendance, study habits, and platform participation."
    });
  }

  return interventions;
}
