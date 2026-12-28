"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Check, ChevronDown, Circle, ClipboardList, Pencil, Plus, Trash2, X } from "lucide-react";
import { Card, EmptyState, Field, inputClass, PageHeading, PrimaryButton } from "@/components/ui";
import { useSemester } from "@/lib/semester-store";
import type { Assignment, AssignmentPriority, AssignmentStatus } from "@/lib/types";

type AssignmentInput = Omit<Assignment, "id">;

const statuses: AssignmentStatus[] = ["Not started", "In progress", "Completed"];
const priorities: AssignmentPriority[] = ["Low", "Medium", "High"];

export default function AssignmentsPage() {
  const { courses, assignments, addAssignment, updateAssignment, deleteAssignment } = useSemester();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Assignment | null>(null);
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");

  const filtered = useMemo(
    () =>
      assignments
        .filter((item) => statusFilter === "All statuses" || item.status === statusFilter)
        .filter((item) => priorityFilter === "All priorities" || item.priority === priorityFilter)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [assignments, statusFilter, priorityFilter],
  );

  function save(form: AssignmentInput) {
    if (editing) updateAssignment({ ...editing, ...form });
    else addAssignment(form);
    setDialogOpen(false);
  }

  function changeStatus(assignment: Assignment, status: AssignmentStatus) {
    updateAssignment({ ...assignment, status });
  }

  function remove(assignment: Assignment) {
    if (window.confirm(`Delete "${assignment.title}"?`)) deleteAssignment(assignment.id);
  }

  return (
    <>
      <PageHeading
        eyebrow="A little less to keep in your head"
        title="Assignments"
        description="Gather your deadlines in one place and take them one at a time."
        action={
          <PrimaryButton
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
            disabled={courses.length === 0}
          >
            <Plus size={16} /> Add assignment
          </PrimaryButton>
        }
      />

      {courses.length === 0 ? (
        <Card className="p-0">
          <EmptyState
            title="Start with a course"
            description="Assignments are linked to a course, so add one first to keep everything organized."
            action={<Link href="/courses" className="text-xs font-semibold text-[#397e69] hover:underline">Go to courses</Link>}
          />
        </Card>
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#e9ecef] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#78858d]">
              <ClipboardList size={15} className="text-[#668878]" />
              <span>{filtered.length} {filtered.length === 1 ? "assignment" : "assignments"}</span>
              <span className="text-[#c0c6ca]">·</span>
              <span>{assignments.filter((item) => item.status !== "Completed").length} still open</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <FilterSelect value={statusFilter} onChange={setStatusFilter} options={["All statuses", ...statuses]} />
              <FilterSelect value={priorityFilter} onChange={setPriorityFilter} options={["All priorities", ...priorities]} />
            </div>
          </div>

          {filtered.length === 0 ? (
            <Card className="p-0">
              <EmptyState
                title={assignments.length ? "No assignments match those filters" : "Nothing on your list yet"}
                description={assignments.length ? "Try another status or priority, or clear the filters." : "Add a deadline and give yourself a clear next step."}
                action={
                  assignments.length ? (
                    <button type="button" onClick={() => { setStatusFilter("All statuses"); setPriorityFilter("All priorities"); }} className="text-xs font-semibold text-[#397e69] hover:underline">Clear filters</button>
                  ) : (
                    <PrimaryButton onClick={() => { setEditing(null); setDialogOpen(true); }}><Plus size={16} /> Add assignment</PrimaryButton>
                  )
                }
              />
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered.map((assignment) => {
                const course = courses.find((item) => item.id === assignment.courseId);
                const due = new Date(`${assignment.dueDate}T00:00:00`);
                const overdue = due < new Date(new Date().toDateString()) && assignment.status !== "Completed";
                return (
                  <Card key={assignment.id} className="p-0">
                    <div className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:px-5">
                      <button
                        type="button"
                        onClick={() => changeStatus(assignment, assignment.status === "Completed" ? "Not started" : "Completed")}
                        aria-label={assignment.status === "Completed" ? "Mark as not started" : "Mark as completed"}
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
                          assignment.status === "Completed"
                            ? "border-[#6f9c82] bg-[#6f9c82] text-white"
                            : "border-[#dce2e3] text-transparent hover:border-[#79a18b] hover:text-[#79a18b]"
                        }`}
                      >
                        {assignment.status === "Completed" ? <Check size={16} /> : <Circle size={16} />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className={`text-sm font-semibold ${assignment.status === "Completed" ? "text-[#849099] line-through" : "text-[#35454f]"}`}>
                            {assignment.title}
                          </h2>
                          <PriorityBadge priority={assignment.priority} />
                        </div>
                        <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#89949c]">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: course?.color ?? "#9aa4aa" }} />
                          {course?.code ?? "Course removed"} <span className="text-[#c4c9cc]">·</span> {course?.name ?? ""}
                        </p>
                      </div>
                      <div className={`flex items-center gap-2 text-xs ${overdue ? "text-[#b96052]" : "text-[#75828a]"}`}>
                        <CalendarDays size={15} />
                        <span className="font-medium">{overdue ? "Overdue · " : ""}{due.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 md:flex md:items-center">
                        <div className="relative">
                          <select
                            aria-label={`Status for ${assignment.title}`}
                            value={assignment.status}
                            onChange={(event) => changeStatus(assignment, event.target.value as AssignmentStatus)}
                            className="h-9 w-full appearance-none rounded-lg border border-[#e8ebed] bg-white pl-3 pr-7 text-[11px] font-medium text-[#687780] outline-none focus:border-[#70a390] md:w-[132px]"
                          >
                            {statuses.map((status) => <option key={status}>{status}</option>)}
                          </select>
                          <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-3 text-[#94a0a6]" />
                        </div>
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            aria-label={`Edit ${assignment.title}`}
                            onClick={() => { setEditing(assignment); setDialogOpen(true); }}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#78858d] hover:bg-[#f1f5f2] hover:text-[#397e69]"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${assignment.title}`}
                            onClick={() => remove(assignment)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9b8582] hover:bg-[#fcf0ee] hover:text-[#b95f51]"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {dialogOpen && <AssignmentDialog assignment={editing} onClose={() => setDialogOpen(false)} onSave={save} />}
    </>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div className="relative">
      <select value={value} onChange={(event) => onChange(event.target.value)} className="h-10 w-full appearance-none rounded-xl border border-[#e7ebed] bg-white pl-3 pr-8 text-xs font-medium text-[#66747d] outline-none focus:border-[#70a390] sm:w-[154px]">
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
      <ChevronDown size={13} className="pointer-events-none absolute right-3 top-3.5 text-[#99a2a8]" />
    </div>
  );
}

function PriorityBadge({ priority }: { priority: AssignmentPriority }) {
  const classes = {
    Low: "bg-[#f0f3f2] text-[#77847d]",
    Medium: "bg-[#fbf2e3] text-[#a97d3f]",
    High: "bg-[#faeae7] text-[#b65c4d]",
  };
  return <span className={`rounded-full px-2 py-1 text-[9px] font-semibold ${classes[priority]}`}>{priority} priority</span>;
}

function AssignmentDialog({
  assignment,
  onClose,
  onSave,
}: {
  assignment: Assignment | null;
  onClose: () => void;
  onSave: (form: AssignmentInput) => void;
}) {
  const { courses } = useSemester();
  const [title, setTitle] = useState(assignment?.title ?? "");
  const [courseId, setCourseId] = useState(assignment?.courseId ?? courses[0]?.id ?? "");
  const [dueDate, setDueDate] = useState(assignment?.dueDate ?? "");
  const [priority, setPriority] = useState<AssignmentPriority>(assignment?.priority ?? "Medium");
  const [status, setStatus] = useState<AssignmentStatus>(assignment?.status ?? "Not started");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({ title: title.trim(), courseId, dueDate, priority, status });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17252f]/40 p-4 backdrop-blur-[2px]">
      <div role="dialog" aria-modal="true" aria-labelledby="assignment-dialog-title" className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl md:p-7">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#668878]">{assignment ? "Update your plan" : "New deadline"}</p>
            <h2 id="assignment-dialog-title" className="mt-1 text-xl font-semibold text-[#2a3a44]">{assignment ? "Edit assignment" : "Add an assignment"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#7d8991] hover:bg-[#f3f5f4]"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Assignment title">
            <input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Research paper outline" className={inputClass} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Course">
              <select required value={courseId} onChange={(event) => setCourseId(event.target.value)} className={inputClass}>
                {courses.map((course) => <option value={course.id} key={course.id}>{course.code} · {course.name}</option>)}
              </select>
            </Field>
            <Field label="Due date">
              <input required type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className={inputClass} />
            </Field>
            <Field label="Priority">
              <select value={priority} onChange={(event) => setPriority(event.target.value as AssignmentPriority)} className={inputClass}>
                {priorities.map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select value={status} onChange={(event) => setStatus(event.target.value as AssignmentStatus)} className={inputClass}>
                {statuses.map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="min-h-11 rounded-xl px-4 text-sm font-semibold text-[#718087] hover:bg-[#f5f6f6]">Cancel</button>
            <PrimaryButton type="submit">{assignment ? "Save changes" : "Add assignment"}</PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
