/** Returns the reasons a student cannot apply to a drive. Empty means eligible. */
export function ineligibilityReasons(student, drive) {
  const reasons = [];
  if (student.cgpa < drive.minCgpa) reasons.push(`CGPA below ${drive.minCgpa}`);
  if (student.backlogs > drive.maxBacklogs) reasons.push('Too many active backlogs');
  if (!drive.branches.includes(student.branch)) reasons.push('Branch not allowed');
  return reasons;
}
