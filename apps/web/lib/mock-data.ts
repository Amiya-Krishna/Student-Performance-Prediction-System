export const riskDistribution = [
  { name: "Safe", value: 212, fill: "#22c55e" },
  { name: "Monitor", value: 56, fill: "#f97316" },
  { name: "At Risk", value: 34, fill: "#f43f5e" }
];

export const studentStatusComparison = [
  { label: "Safe Students", students: 212, fill: "#0ea5e9" },
  { label: "At-Risk Students", students: 34, fill: "#f43f5e" }
];

export const featureImportanceMock = [
  { feature: "Attendance", score: 91 },
  { feature: "Midterm Score", score: 87 },
  { feature: "Study Hours", score: 79 },
  { feature: "LMS Activity", score: 72 },
  { feature: "Assignments", score: 68 }
];

export const summaryMetrics = [
  {
    title: "Students Monitored",
    value: "302",
    detail: "Current active profiles",
    accent: "from-sky-500/20 to-cyan-500/5"
  },
  {
    title: "At-Risk Rate",
    value: "11.3%",
    detail: "Down 2.1% from last cycle",
    accent: "from-rose-500/20 to-orange-400/5"
  },
  {
    title: "Avg. Pass Likelihood",
    value: "88.4%",
    detail: "Model-based cohort average",
    accent: "from-emerald-500/20 to-lime-400/5"
  },
  {
    title: "Interventions Opened",
    value: "19",
    detail: "Support plans in progress",
    accent: "from-violet-500/20 to-sky-400/5"
  }
];
