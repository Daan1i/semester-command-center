"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Assignment, Course } from "@/lib/types";

const STORAGE_KEY = "smart-semester-command-center";
const courseColors = ["#397e69", "#d18b4d", "#6e78ba", "#4c8fa1", "#a86682"];

type SemesterContextValue = {
  courses: Course[];
  assignments: Assignment[];
  addCourse: (course: Omit<Course, "id" | "color">) => void;
  updateCourse: (course: Course) => void;
  deleteCourse: (id: string) => void;
  recordAttendance: (id: string, attended: boolean) => void;
  addAssignment: (assignment: Omit<Assignment, "id">) => void;
  updateAssignment: (assignment: Assignment) => void;
  deleteAssignment: (id: string) => void;
};

const SemesterContext = createContext<SemesterContextValue | null>(null);

export function SemesterProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved) as {
          courses?: Course[];
          assignments?: Assignment[];
        };
        setCourses(data.courses ?? []);
        setAssignments(data.assignments ?? []);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ courses, assignments }));
  }, [assignments, courses, ready]);

  const addCourse = useCallback((course: Omit<Course, "id" | "color">) => {
    setCourses((items) => [
      ...items,
      {
        ...course,
        id: crypto.randomUUID(),
        color: courseColors[items.length % courseColors.length],
      },
    ]);
  }, []);

  const updateCourse = useCallback((course: Course) => {
    setCourses((items) => items.map((item) => (item.id === course.id ? course : item)));
  }, []);

  const deleteCourse = useCallback((id: string) => {
    setCourses((items) => items.filter((item) => item.id !== id));
    setAssignments((items) => items.filter((item) => item.courseId !== id));
  }, []);

  const recordAttendance = useCallback((id: string, attended: boolean) => {
    setCourses((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              attendedClasses: item.attendedClasses + (attended ? 1 : 0),
              totalClasses: item.totalClasses + 1,
            }
          : item,
      ),
    );
  }, []);

  const addAssignment = useCallback((assignment: Omit<Assignment, "id">) => {
    setAssignments((items) => [...items, { ...assignment, id: crypto.randomUUID() }]);
  }, []);

  const updateAssignment = useCallback((assignment: Assignment) => {
    setAssignments((items) =>
      items.map((item) => (item.id === assignment.id ? assignment : item)),
    );
  }, []);

  const deleteAssignment = useCallback((id: string) => {
    setAssignments((items) => items.filter((item) => item.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      courses,
      assignments,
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
      addCourse,
      updateCourse,
      deleteCourse,
      recordAttendance,
      addAssignment,
      updateAssignment,
      deleteAssignment,
    ],
  );

  return <SemesterContext.Provider value={value}>{children}</SemesterContext.Provider>;
}

export function useSemester() {
  const context = useContext(SemesterContext);
  if (!context) throw new Error("useSemester must be used inside SemesterProvider");
  return context;
}
