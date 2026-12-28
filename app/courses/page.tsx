"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  MoreHorizontal,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import { Card, EmptyState, Field, inputClass, PageHeading, PrimaryButton, StatusBadge } from "@/components/ui";
import { attendancePercent, attendanceStatus, recoveryClasses, safeAbsences } from "@/lib/attendance";
import { useSemester } from "@/lib/semester-store";
import type { Course } from "@/lib/types";

type CourseInput = Omit<Course, "id" | "color">;

export default function CoursesPage() {
  const { courses, addCourse, updateCourse, deleteCourse, recordAttendance } = useSemester();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(course: Course) {
    setEditing(course);
    setDialogOpen(true);
  }

  function saveCourse(form: CourseInput) {
    if (editing) updateCourse({ ...editing, ...form });
    else addCourse(form);
    setDialogOpen(false);
  }

  function removeCourse(course: Course) {
    if (window.confirm(`Delete ${course.name} and its assignments?`)) deleteCourse(course.id);
  }

  return (
    <>
      <PageHeading
        eyebrow="The classes that make your semester"
        title="Courses & attendance"
        description="Know where you stand, and keep every class count up to date."
        action={
          <PrimaryButton onClick={openCreate}>
            <Plus size={16} /> Add course
          </PrimaryButton>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <SummaryCard label="Courses this semester" value={courses.length} />
        <SummaryCard label="Classes attended" value={courses.reduce((sum, item) => sum + item.attendedClasses, 0)} />
        <SummaryCard label="Need a little attention" value={courses.filter((item) => attendanceStatus(item) !== "Safe").length} />
      </div>

      {courses.length === 0 ? (
        <Card className="p-0">
          <EmptyState
            title="A fresh start"
            description="Add your first course to track attendance and see how many classes you can safely miss."
            action={<PrimaryButton onClick={openCreate}><Plus size={16} /> Add your first course</PrimaryButton>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {courses.map((course) => {
            const percent = attendancePercent(course);
            const status = attendanceStatus(course);
            const safe = safeAbsences(course);
            const recovery = recoveryClasses(course);
            return (
              <Card key={course.id} className="overflow-hidden p-0">
                <div className="h-1" style={{ backgroundColor: course.color }} />
                <div className="p-5 md:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] text-[11px] font-bold tracking-wide text-white" style={{ backgroundColor: course.color }}>
                      {course.code.slice(0, 4).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a959d]">{course.code}</span>
                        <StatusBadge status={status} />
                      </div>
                      <h2 className="mt-1 truncate text-base font-semibold text-[#2e3e48]">{course.name}</h2>
                      <p className="mt-1 text-[11px] text-[#909aa2]">Minimum attendance {course.minAttendancePct}%</p>
                    </div>
                    <div className="group relative">
                      <button
                        type="button"
                        aria-label={`Options for ${course.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#89949c] hover:bg-[#f4f6f5]"
                        onClick={(event) => {
                          const menu = event.currentTarget.nextElementSibling;
                          menu?.classList.toggle("hidden");
                        }}
                      >
                        <MoreHorizontal size={19} />
                      </button>
                      <div className="absolute right-0 top-10 z-10 hidden w-32 rounded-xl border border-[#e9ecee] bg-white p-1 shadow-lg">
                        <button type="button" onClick={() => openEdit(course)} className="w-full rounded-lg px-3 py-2 text-left text-xs text-[#52616b] hover:bg-[#f5f7f6]">Edit course</button>
                        <button type="button" onClick={() => removeCourse(course)} className="w-full rounded-lg px-3 py-2 text-left text-xs text-[#b65d50] hover:bg-[#fcf1ef]">Delete course</button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-wide text-[#919ba2]">Attendance</p>
                      <p className="mt-1 text-[28px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[#293a44]">
                        {percent}<span className="ml-0.5 text-sm font-medium text-[#718087]">%</span>
                      </p>
                    </div>
                    <p className="text-xs text-[#869199]">
                      <span className="font-semibold text-[#465760]">{course.attendedClasses}</span> / {course.totalClasses} classes
                    </p>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eff2f1]">
                    <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(percent, 100)}%`, backgroundColor: course.color }} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className={`rounded-xl px-3 py-3 ${status === "At risk" ? "bg-[#fbefed]" : "bg-[#f3f7f4]"}`}>
                      <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#78868c]">
                        {status === "At risk" ? <CircleAlert size={13} className="text-[#bc6f61]" /> : <ShieldCheck size={13} className="text-[#5b8c72]" />}
                        {status === "At risk" ? "Classes to recover" : "Safe absences"}
                      </div>
                      <p className={`mt-1 text-sm font-semibold ${status === "At risk" ? "text-[#a95348]" : "text-[#3f725b]"}`}>
                        {status === "At risk" ? `${recovery} class${recovery === 1 ? "" : "es"}` : `${safe} class${safe === 1 ? "" : "es"}`}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#f7f7f8] px-3 py-3">
                      <p className="text-[10px] font-medium text-[#8b959c]">Required to stay safe</p>
                      <p className="mt-1 text-sm font-semibold text-[#475760]">{course.minAttendancePct}%</p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-[#edf0f1] pt-4">
                    <button
                      type="button"
                      onClick={() => recordAttendance(course.id, true)}
                      className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#edf5f0] px-3 text-xs font-semibold text-[#39775f] transition hover:bg-[#e2efe7]"
                    >
                      <Check size={14} /> + Attended
                    </button>
                    <button
                      type="button"
                      onClick={() => recordAttendance(course.id, false)}
                      className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#f5f6f7] px-3 text-xs font-semibold text-[#687780] transition hover:bg-[#eceff0]"
                    >
                      <X size={14} /> + Missed
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${course.name}`}
                      onClick={() => openEdit(course)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e8ebed] text-[#728087] transition hover:bg-[#f6f8f7]"
                    >
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {dialogOpen && (
        <CourseDialog course={editing} onClose={() => setDialogOpen(false)} onSave={saveCourse} />
      )}
    </>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-[#e9ecef] bg-white px-5 py-4">
      <p className="text-[11px] font-medium text-[#849098]">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-[#31414b]">{value}</p>
    </div>
  );
}

function CourseDialog({
  course,
  onClose,
  onSave,
}: {
  course: Course | null;
  onClose: () => void;
  onSave: (form: CourseInput) => void;
}) {
  const [code, setCode] = useState(course?.code ?? "");
  const [name, setName] = useState(course?.name ?? "");
  const [attended, setAttended] = useState(String(course?.attendedClasses ?? 0));
  const [total, setTotal] = useState(String(course?.totalClasses ?? 0));
  const [minimum, setMinimum] = useState(String(course?.minAttendancePct ?? 75));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      code: code.trim(),
      name: name.trim(),
      attendedClasses: Number(attended),
      totalClasses: Number(total),
      minAttendancePct: Number(minimum),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17252f]/40 p-4 backdrop-blur-[2px]">
      <div role="dialog" aria-modal="true" aria-labelledby="course-dialog-title" className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl md:p-7">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#668878]">{course ? "Make a change" : "New course"}</p>
            <h2 id="course-dialog-title" className="mt-1 text-xl font-semibold text-[#2a3a44]">{course ? "Edit course" : "Add a course"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#7d8991] hover:bg-[#f3f5f4]">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Course code">
              <input required maxLength={14} value={code} onChange={(event) => setCode(event.target.value)} placeholder="e.g. BIO 204" className={inputClass} />
            </Field>
            <Field label="Course name">
              <input required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Human Biology" className={inputClass} />
            </Field>
            <Field label="Classes attended">
              <input type="number" min="0" max={total || undefined} required value={attended} onChange={(event) => setAttended(event.target.value)} className={inputClass} />
            </Field>
            <Field label="Total classes held">
              <input type="number" min="0" required value={total} onChange={(event) => setTotal(event.target.value)} className={inputClass} />
            </Field>
            <Field label="Minimum attendance">
              <div className="relative">
                <input type="number" min="1" max="100" required value={minimum} onChange={(event) => setMinimum(event.target.value)} className={`${inputClass} pr-9`} />
                <span className="absolute right-3 top-3 text-xs text-[#929ca3]">%</span>
              </div>
            </Field>
          </div>
          <p className="rounded-xl bg-[#f5f8f6] px-3 py-2.5 text-[11px] leading-5 text-[#71817a]">
            Attendance is calculated from classes attended and classes held. Your minimum is set to 75% by default.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="min-h-11 rounded-xl px-4 text-sm font-semibold text-[#718087] hover:bg-[#f5f6f6]">Cancel</button>
            <PrimaryButton type="submit">{course ? "Save changes" : "Add course"}</PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
