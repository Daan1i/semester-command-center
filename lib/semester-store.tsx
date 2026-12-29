"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Assignment, Course } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";

const courseColors = ["#397e69", "#d18b4d", "#6e78ba", "#4c8fa1", "#a86682"];
type CourseRow = Database["public"]["Tables"]["courses"]["Row"];
type AssignmentRow = Database["public"]["Tables"]["assignments"]["Row"];

type SemesterContextValue = {
  courses: Course[];
  assignments: Assignment[];
  error: string | null;
  dismissError: () => void;
  addCourse: (course: Omit<Course, "id" | "color">) => Promise<void>;
  updateCourse: (course: Course) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  recordAttendance: (id: string, attended: boolean) => Promise<void>;
  addAssignment: (assignment: Omit<Assignment, "id">) => Promise<void>;
  updateAssignment: (assignment: Assignment) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;
};

const SemesterContext = createContext<SemesterContextValue | null>(null);

export function SemesterProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSemester() {
      try {
        const supabase = createClient();
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!userData.user) {
          setCourses([]);
          setAssignments([]);
          return;
        }

        const [courseResult, assignmentResult] = await Promise.all([
          supabase.from("courses").select("*").order("name"),
          supabase.from("assignments").select("*").order("due_date"),
        ]);
        if (courseResult.error) throw courseResult.error;
        if (assignmentResult.error) throw assignmentResult.error;
        setCourses(courseResult.data.map(mapCourse));
        setAssignments(assignmentResult.data.map(mapAssignment));
      } catch (loadError) {
        setError(messageForError(loadError));
      }
    }

    void loadSemester();
  }, []);

  const perform = useCallback(async (action: () => Promise<void>) => {
    setError(null);
    try {
      await action();
    } catch (actionError) {
      setError(messageForError(actionError));
    }
  }, []);

  const addCourse = useCallback(
    (course: Omit<Course, "id" | "color">) =>
      perform(async () => {
        const supabase = createClient();
        const userId = await requireUserId(supabase);
        const color = courseColors[courses.length % courseColors.length];
        const { data, error: insertError } = await supabase
          .from("courses")
          .insert({
            user_id: userId,
            code: course.code,
            name: course.name,
            attended_classes: course.attendedClasses,
            total_classes: course.totalClasses,
            min_attendance_pct: course.minAttendancePct,
            color,
          })
          .select()
          .single();
        if (insertError) throw insertError;
        setCourses((items) => [...items, mapCourse(data)]);
      }),
    [courses.length, perform],
  );

  const updateCourse = useCallback(
    (course: Course) =>
      perform(async () => {
        const supabase = createClient();
        const userId = await requireUserId(supabase);
        const { data, error: updateError } = await supabase
          .from("courses")
          .update({
            code: course.code,
            name: course.name,
            attended_classes: course.attendedClasses,
            total_classes: course.totalClasses,
            min_attendance_pct: course.minAttendancePct,
            color: course.color,
          })
          .eq("id", course.id)
          .eq("user_id", userId)
          .select()
          .single();
        if (updateError) throw updateError;
        const updated = mapCourse(data);
        setCourses((items) => items.map((item) => (item.id === updated.id ? updated : item)));
      }),
    [perform],
  );

  const deleteCourse = useCallback(
    (id: string) =>
      perform(async () => {
        const supabase = createClient();
        const userId = await requireUserId(supabase);
        const { error: deleteError } = await supabase
          .from("courses")
          .delete()
          .eq("id", id)
          .eq("user_id", userId)
          .select("id")
          .single();
        if (deleteError) throw deleteError;
        setCourses((items) => items.filter((item) => item.id !== id));
        setAssignments((items) => items.filter((item) => item.courseId !== id));
      }),
    [perform],
  );

  const recordAttendance = useCallback(
    (id: string, attended: boolean) => {
      const course = courses.find((item) => item.id === id);
      if (!course) {
        setError("That course could not be found. Refresh the page and try again.");
        return Promise.resolve();
      }
      return updateCourse({
        ...course,
        attendedClasses: course.attendedClasses + (attended ? 1 : 0),
        totalClasses: course.totalClasses + 1,
      });
    },
    [courses, updateCourse],
  );

  const addAssignment = useCallback(
    (assignment: Omit<Assignment, "id">) =>
      perform(async () => {
        const supabase = createClient();
        const userId = await requireUserId(supabase);
        const { data, error: insertError } = await supabase
          .from("assignments")
          .insert({
            user_id: userId,
            title: assignment.title,
            course_id: assignment.courseId,
            due_date: assignment.dueDate,
            priority: assignment.priority,
            status: assignment.status,
          })
          .select()
          .single();
        if (insertError) throw insertError;
        setAssignments((items) => [...items, mapAssignment(data)]);
      }),
    [perform],
  );

  const updateAssignment = useCallback(
    (assignment: Assignment) =>
      perform(async () => {
        const supabase = createClient();
        const userId = await requireUserId(supabase);
        const { data, error: updateError } = await supabase
          .from("assignments")
          .update({
            title: assignment.title,
            course_id: assignment.courseId,
            due_date: assignment.dueDate,
            priority: assignment.priority,
            status: assignment.status,
          })
          .eq("id", assignment.id)
          .eq("user_id", userId)
          .select()
          .single();
        if (updateError) throw updateError;
        const updated = mapAssignment(data);
        setAssignments((items) =>
          items.map((item) => (item.id === updated.id ? updated : item)),
        );
      }),
    [perform],
  );

  const deleteAssignment = useCallback(
    (id: string) =>
      perform(async () => {
        const supabase = createClient();
        const userId = await requireUserId(supabase);
        const { error: deleteError } = await supabase
          .from("assignments")
          .delete()
          .eq("id", id)
          .eq("user_id", userId)
          .select("id")
          .single();
        if (deleteError) throw deleteError;
        setAssignments((items) => items.filter((item) => item.id !== id));
      }),
    [perform],
  );

  const dismissError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({
      courses,
      assignments,
      error,
      dismissError,
      addCourse,
      updateCourse,
      deleteCourse,
      recordAttendance,
      addAssignment,
      updateAssignment,
      deleteAssignment,
    }),
    [
      courses,
      assignments,
      error,
      dismissError,
      addCourse,
      updateCourse,
      deleteCourse,
      recordAttendance,
      addAssignment,
      updateAssignment,
      deleteAssignment,
    ],
  );

  return (
    <SemesterContext.Provider value={value}>
      {error && (
        <div
          role="alert"
          className="fixed left-1/2 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-start justify-between gap-4 rounded-xl border border-[#f0d7d2] bg-white px-4 py-3 text-sm text-[#9c4e42] shadow-lg"
        >
          <span>{error}</span>
          <button type="button" onClick={dismissError} className="shrink-0 font-semibold">
            Dismiss
          </button>
        </div>
      )}
      {children}
    </SemesterContext.Provider>
  );
}

async function requireUserId(
  supabase: ReturnType<typeof createClient>,
): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error("Your session has expired. Sign in again to continue.");
  return data.user.id;
}

function mapCourse(row: CourseRow): Course {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    attendedClasses: row.attended_classes,
    totalClasses: row.total_classes,
    minAttendancePct: row.min_attendance_pct,
    color: row.color,
  };
}

function mapAssignment(row: AssignmentRow): Assignment {
  return {
    id: row.id,
    title: row.title,
    courseId: row.course_id,
    dueDate: row.due_date,
    priority: row.priority,
    status: row.status,
  };
}

function messageForError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Your semester data could not be saved. Please try again.";
}

export function useSemester() {
  const context = useContext(SemesterContext);
  if (!context) throw new Error("useSemester must be used inside SemesterProvider");
  return context;
}
