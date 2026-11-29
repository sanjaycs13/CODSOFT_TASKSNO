export function percentage(marks: number, max: number) {
  return max > 0 ? Math.round((marks / max) * 1000) / 10 : 0;
}

export function gradeFor(pct: number) {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}
