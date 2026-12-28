"use client";

import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Plus,
} from "lucide-react";
import { Card, EmptyState, PageHeading, StatusBadge } from "@/components/ui";
import { attendancePercent, attendanceStatus } from "@/lib/attendance";
import { useSemester } from "@/lib/semester-store";

const dateLabel = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

export default function DashboardPage() {
  const { courses, assignments } = useSemester();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekEnd = new Date(today);
  weekEnd.setDate(today.getDate() + 7);
  const pending = assignments.filter((item) => item.status !== "Completed");
  const dueThisWeek = pending.filter((item) => {
    const due = new Date(`${item.dueDate}T00:00:00`);
    return due >= today && due < weekEnd;
  }).length;
  const totalHeld = courses.reduce((sum, course) => sum + course.totalClasses, 0);
  const totalAttended = courses.reduce((sum, course) => sum + course.attendedClasses, 0);
  const overall = totalHeld === 0 ? 0 : Math.round((totalAttended / totalHeld) * 100);
  const atRisk = courses.filter((course) => attendanceStatus(course) === "At risk").length;
  const upcoming = pending
    .filter((item) => new Date(`${item.dueDate}T23:59:59`) >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  return (
    <>
      <PageHeading
        eyebrow="Your semester, in focus"
        title="Good to see you."
        description={`${dateLabel.format(now)} · Here's the shape of your week.`}
        action={
          <Link
            href="/assignments"
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-[#e1e6e8] bg-white px-4 text-sm font-semibold text-[#465660] transition hover:bg-[#f8faf9] sm:self-auto"
          >
            <Plus size={16} /> Add assignment
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Overall attendance"
          value={`${overall}%`}
          helper={`${totalAttended} of ${totalHeld} classes attended`}
          icon={<BookOpen size={17} />}
          tint="green"
        />
        <Kpi
          label="Courses at risk"
          value={String(atRisk)}
          helper={atRisk ? "A little attention could help" : "You're in a good place"}
          icon={<CircleAlert size={17} />}
          tint={atRisk ? "rose" : "green"}
        />
        <Kpi
          label="Pending assignments"
          value={String(pending.length)}
          helper={`${assignments.length - pending.length} completed so far`}
          icon={<ClipboardList size={17} />}
          tint="blue"
        />
        <Kpi
          label="Due this week"
          value={String(dueThisWeek)}
          helper="Coming up in the next 7 days"
          icon={<CalendarDays size={17} />}
          tint="amber"
        />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.25fr_0.85fr]">
        <Card>
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#2e3d47]">Attendance snapshot</p>
              <p className="mt-1 text-xs text-[#8a949c]">A quick read on where you stand</p>
            </div>
            <Link href="/courses" className="inline-flex items-center gap-1 text-xs font-semibold text-[#397e69] hover:text-[#285f50]">
              All courses <ArrowRight size={14} />
            </Link>
          </div>
          {courses.length === 0 ? (
            <EmptyState
              title="Your courses will show up here"
              description="Add a course and keep your attendance in one calm, clear place."
              action={
                <Link href="/courses" className="inline-flex items-center gap-2 text-xs font-semibold text-[#397e69]">
                  Add your first course <ArrowRight size={14} />
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-[#eff1f2]">
              {courses.slice(0, 5).map((course) => {
                const percent = attendancePercent(course);
                return (
                  <div key={course.id} className="grid grid-cols-[1fr_auto] items-center gap-4 py-4 first:pt-1">
                    <div className="min-w-0">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: course.color }} />
                        <p className="truncate text-sm font-medium text-[#364650]">{course.name}</p>
                        <span className="hidden text-[10px] text-[#98a1a8] sm:inline">{course.code}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-[#eef1f2]">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.min(percent, 100)}%`,
                            backgroundColor: course.color,
                          }}
                        />
                      </div>
                      <p className="mt-1.5 text-[10px] text-[#929ca4]">
                        {course.attendedClasses} of {course.totalClasses} classes
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-sm font-semibold tabular-nums text-[#34444e]">{percent}%</span>
                      <StatusBadge status={attendanceStatus(course)} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#2e3d47]">Upcoming deadlines</p>
              <p className="mt-1 text-xs text-[#8a949c]">A little look ahead</p>
            </div>
            <Link href="/assignments" className="inline-flex items-center gap-1 text-xs font-semibold text-[#397e69] hover:text-[#285f50]">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState
              title="Nothing due on the horizon"
              description="Add an assignment whenever something lands on your plate."
              action={
                <Link href="/assignments" className="inline-flex items-center gap-2 text-xs font-semibold text-[#397e69]">
                  Open assignments <ArrowRight size={14} />
                </Link>
              }
            />
          ) : (
            <div className="space-y-2">
              {upcoming.map((assignment) => {
                const course = courses.find((item) => item.id === assignment.courseId);
                const due = new Date(`${assignment.dueDate}T00:00:00`);
                const days = Math.round((due.getTime() - today.getTime()) / 86400000);
                return (
                  <div key={assignment.id} className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-[#f8faf9]">
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-[#f0f4f2] text-[#527c6a]">
                      <span className="text-[9px] font-bold uppercase">{due.toLocaleDateString("en", { month: "short" })}</span>
                      <span className="text-sm font-semibold leading-4">{due.getDate()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#374751]">{assignment.title}</p>
                      <p className="mt-1 truncate text-[10px] text-[#8c969e]">{course?.code ?? "Course removed"}</p>
                    </div>
                    <span className={`shrink-0 text-[10px] font-medium ${days <= 1 ? "text-[#bb705e]" : "text-[#89949c]"}`}>
                      {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Link href="/courses" className="group flex items-center gap-4 rounded-2xl border border-[#e8ecea] bg-[#edf4f0] p-5 transition hover:bg-[#e6f0ea]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#397e69]"><BookOpen size={19} /></div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#344b40]">Keep attendance up to date</p>
            <p className="mt-1 text-xs text-[#74877c]">Log today's classes in a couple of taps.</p>
          </div>
          <ArrowRight className="text-[#678677] transition group-hover:translate-x-1" size={17} />
        </Link>
        <Link href="/assignments" className="group flex items-center gap-4 rounded-2xl border border-[#eee8df] bg-[#f7f2eb] p-5 transition hover:bg-[#f3ece1]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#b77d42]"><CalendarDays size={19} /></div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#54483a]">Make room for what's next</p>
            <p className="mt-1 text-xs text-[#918477]">Capture deadlines before they sneak up.</p>
          </div>
          <ArrowRight className="text-[#9c8267] transition group-hover:translate-x-1" size={17} />
        </Link>
      </div>
    </>
  );
}

function Kpi({
  label,
  value,
  helper,
  icon,
  tint,
}: {
  label: string;
  value: string;
  helper: string;
  icon: React.ReactNode;
  tint: "green" | "rose" | "blue" | "amber";
}) {
  const colors = {
    green: "bg-[#eaf3ed] text-[#3d8066]",
    rose: "bg-[#f9ecea] text-[#bb685c]",
    blue: "bg-[#edf0f8] text-[#6b76a9]",
    amber: "bg-[#fbf2e5] text-[#b17b3d]",
  };
  const Trend = tint === "rose" ? ArrowDownRight : ArrowUpRight;
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[#79858e]">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${colors[tint]}`}>{icon}</span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[28px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[#283943]">{value}</p>
          <p className="mt-2 text-[10px] text-[#929ca3]">{helper}</p>
        </div>
        <Trend size={15} className={tint === "rose" ? "text-[#bd776a]" : "text-[#71a087]"} />
      </div>
    </Card>
  );
}
