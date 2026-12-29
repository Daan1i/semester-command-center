import type { AssignmentPriority, AssignmentStatus } from "@/lib/types";

type CourseRow = {
  id: string;
  user_id: string;
  code: string;
  name: string;
  attended_classes: number;
  total_classes: number;
  min_attendance_pct: number;
  color: string;
};

type AssignmentRow = {
  id: string;
  user_id: string;
  course_id: string;
  title: string;
  due_date: string;
  priority: AssignmentPriority;
  status: AssignmentStatus;
};

export type Database = {
  public: {
    Tables: {
      courses: {
        Row: CourseRow;
        Insert: Omit<CourseRow, "id"> & { id?: string };
        Update: Partial<Omit<CourseRow, "id" | "user_id">>;
        Relationships: [];
      };
      assignments: {
        Row: AssignmentRow;
        Insert: Omit<AssignmentRow, "id"> & { id?: string };
        Update: Partial<Omit<AssignmentRow, "id" | "user_id">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
