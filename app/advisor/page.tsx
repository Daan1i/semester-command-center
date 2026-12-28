"use client";

import { useState, type FormEvent } from "react";
import { ArrowUp, Bot, LoaderCircle, Sparkles, UserRound } from "lucide-react";
import { Card, PageHeading } from "@/components/ui";
import { attendancePercent, attendanceStatus } from "@/lib/attendance";
import { useSemester } from "@/lib/semester-store";

type Message = { role: "user" | "assistant"; content: string };

const starters = [
  "Which course should I focus on this week?",
  "Help me plan the assignments due soon.",
  "How can I get my attendance back on track?",
];

export default function AdvisorPage() {
  const { courses, assignments } = useSemester();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(event?: FormEvent<HTMLFormElement>, suggested?: string) {
    event?.preventDefault();
    const content = (suggested ?? draft).trim();
    if (!content || loading) return;
    const nextMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setDraft("");
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          context: {
            courses: courses.map((course) => ({
              code: course.code,
              name: course.name,
              attendancePercent: attendancePercent(course),
              minimumAttendancePct: course.minAttendancePct,
              status: attendanceStatus(course),
            })),
            assignments: assignments.map((assignment) => ({
              title: assignment.title,
              dueDate: assignment.dueDate,
              priority: assignment.priority,
              status: assignment.status,
              course: courses.find((course) => course.id === assignment.courseId)?.code ?? "Unknown course",
            })),
          },
        }),
      });
      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "The advisor couldn't respond. Try again.");
      setMessages((current) => [...current, { role: "assistant", content: data.reply ?? "I couldn't form a response. Please try again." }]);
    } catch (requestError) {
      setMessages((current) => current.filter((message, index) => !(index === current.length - 1 && message.role === "user")));
      setDraft(content);
      setError(requestError instanceof Error ? requestError.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="A thoughtful second brain"
        title="AI advisor"
        description="Ask for help making a plan, understanding your attendance, or choosing what to tackle next."
      />
      <div className="mx-auto max-w-[860px]">
        <Card className="overflow-hidden p-0">
          <div className="flex items-center gap-3 border-b border-[#edf0f1] px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4f0] text-[#397e69]"><Sparkles size={18} /></div>
            <div>
              <p className="text-sm font-semibold text-[#33434d]">Semester advisor</p>
              <p className="mt-0.5 text-[10px] text-[#89949b]">Your courses and deadlines are included for context</p>
            </div>
            <span className="ml-auto flex items-center gap-1.5 text-[10px] font-medium text-[#718d7d]"><span className="h-1.5 w-1.5 rounded-full bg-[#70a182]" /> Ready</span>
          </div>

          <div className="flex min-h-[420px] flex-col gap-5 p-5 md:min-h-[500px] md:p-7">
            {messages.length === 0 ? (
              <div className="m-auto max-w-lg text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#edf4f0] text-[#397e69]"><Bot size={25} /></div>
                <h2 className="text-lg font-semibold tracking-tight text-[#32434d]">Let's make this semester feel manageable.</h2>
                <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#849099]">
                  I can help you think through your attendance and assignments using the information in your workspace.
                </p>
                <div className="mt-6 flex flex-col gap-2">
                  {starters.map((starter) => (
                    <button key={starter} type="button" disabled={loading} onClick={() => void sendMessage(undefined, starter)} className="rounded-xl border border-[#e8edeb] px-4 py-3 text-left text-xs font-medium text-[#63736d] transition hover:border-[#cbded2] hover:bg-[#f7faf8]">
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {messages.map((message, index) => (
                  <div key={`${index}-${message.role}`} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    {message.role === "assistant" && <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#edf4f0] text-[#397e69]"><Bot size={16} /></div>}
                    <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-xs leading-6 ${message.role === "user" ? "rounded-tr-sm bg-[#2f725f] text-white" : "rounded-tl-sm bg-[#f4f6f5] text-[#45565f]"}`}>
                      {message.content}
                    </div>
                    {message.role === "user" && <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f1f2f4] text-[#78848b]"><UserRound size={15} /></div>}
                  </div>
                ))}
                {loading && <div className="flex items-center gap-3 text-xs text-[#87938c]"><div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#edf4f0] text-[#397e69]"><Bot size={16} /></div><LoaderCircle className="animate-spin" size={15} /> Thinking through it…</div>}
                <div aria-live="polite" className="text-xs text-[#b65f50]">{error}</div>
              </div>
            )}
          </div>
          <form onSubmit={(event) => void sendMessage(event)} className="border-t border-[#edf0f1] bg-[#fcfdfc] p-4 md:p-5">
            <div className="flex items-end gap-3 rounded-2xl border border-[#e5e9e7] bg-white p-2 pl-4 focus-within:border-[#8db5a0] focus-within:ring-2 focus-within:ring-[#e5f0ea]">
              <textarea
                rows={1}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Ask your semester advisor…"
                aria-label="Message to your semester advisor"
                className="max-h-28 min-h-9 flex-1 resize-y bg-transparent py-2 text-xs leading-5 text-[#33434d] outline-none placeholder:text-[#a3acb0]"
              />
              <button type="submit" disabled={!draft.trim() || loading} aria-label="Send message" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2f725f] text-white transition hover:bg-[#285f50] disabled:cursor-not-allowed disabled:bg-[#d9e2dd]">
                <ArrowUp size={17} />
              </button>
            </div>
            <p className="mt-2 px-1 text-[9px] text-[#a0a9ad]">AI can make mistakes. Double-check important dates and school policies.</p>
          </form>
        </Card>
      </div>
    </>
  );
}
