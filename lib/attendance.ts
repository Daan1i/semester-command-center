import type { AttendanceStatus, Course } from "@/lib/types";

export function attendancePercent(course: Course) {
  if (course.totalClasses === 0) return 0;
  return Math.round((course.attendedClasses / course.totalClasses) * 100);
}

export function attendanceStatus(course: Course): AttendanceStatus {
  const percent =
    course.totalClasses === 0
      ? 0
      : (course.attendedClasses / course.totalClasses) * 100;
  if (percent < course.minAttendancePct) return "At risk";
  if (percent < course.minAttendancePct + 5) return "Borderline";
  return "Safe";
}

export function safeAbsences(course: Course) {
  const safe = Math.floor(
    course.attendedClasses / (course.minAttendancePct / 100) - course.totalClasses,
  );
  return Math.max(0, safe);
}

export function recoveryClasses(course: Course) {
  const current =
    course.totalClasses === 0
      ? 0
      : (course.attendedClasses / course.totalClasses) * 100;
  if (current >= course.minAttendancePct) return 0;
  const rate = course.minAttendancePct / 100;
  return Math.ceil(
    (rate * course.totalClasses - course.attendedClasses) / (1 - rate),
  );
}
