export type Course = {
  id: string;
  code: string;
  name: string;
  attendedClasses: number;
  totalClasses: number;
  minAttendancePct: number;
  color: string;
};

export type AssignmentStatus = "Not started" | "In progress" | "Completed";
export type AssignmentPriority = "Low" | "Medium" | "High";

export type Assignment = {
  id: string;
  title: string;
  courseId: string;
  dueDate: string;
  priority: AssignmentPriority;
  status: AssignmentStatus;
};

export type AttendanceStatus = "Safe" | "Borderline" | "At risk";
