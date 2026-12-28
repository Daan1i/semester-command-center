# AGENTS.md — Smart Semester & Attendance Command Center

## Coding Rules
- Follow latest Next.js (App Router), TypeScript, and Tailwind CSS best practices.
- Keep code clean and concise; no unnecessary defensive programming or over-engineering.
- Build only the specified features—no placeholder tabs, dead buttons, or unrequested extras.
- Do not use emojis anywhere in the UI, code, or documentation.

## Core Features
1. Responsive App Shell: Sidebar/mobile nav with Dashboard, Courses & Attendance, Assignments, AI Advisor, and Sign Out.
2. Courses & Attendance: Add, edit, delete courses (code, name, attended_classes, total_classes, min_attendance_pct default 75). Quick "+ Attended" and "+ Missed" buttons, attendance %, Safe/Borderline/At Risk badge, and safe-absence / recovery-class calculation.
3. Assignments: Add, edit, delete assignments linked to a course (title, course_id, due_date, priority, status) with status/priority filters.
4. Dashboard: Live KPIs (overall attendance %, courses at risk, pending assignments, due this week) plus Attendance Snapshot and Upcoming Deadlines.
5. AI Advisor: Chat page connected to a server-side `/api/chat` route using OpenRouter API with live user course/assignment context.
