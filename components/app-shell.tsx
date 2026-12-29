"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Courses & Attendance", href: "/courses", icon: BookOpen },
  { label: "Assignments", href: "/assignments", icon: CalendarDays },
  { label: "AI Advisor", href: "/advisor", icon: Sparkles },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f6f8]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-[#e8ebee] bg-white px-5 py-7 lg:flex">
        <Brand />
        <Nav pathname={pathname} />
        <div className="mt-auto rounded-2xl bg-[#f4f7f5] p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#397e69] shadow-sm">
            <Sparkles size={17} />
          </div>
          <p className="text-sm font-semibold text-[#273641]">A steadier semester</p>
          <p className="mt-1 text-xs leading-5 text-[#78838f]">
            Keep the small things on track, one class at a time.
          </p>
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-[#edf0f2] pt-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6eee9] text-xs font-bold text-[#397e69]">
            SS
          </div>
          <div>
            <p className="text-sm font-semibold text-[#273641]">My semester</p>
            <p className="text-xs text-[#8b949e]">Personal workspace</p>
          </div>
        </div>
        <SignOutButton />
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-[#e8ebee] bg-white/95 px-5 backdrop-blur md:px-8 lg:hidden">
          <Brand compact />
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e8ebee] text-[#34434e]"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </header>
        {menuOpen && (
          <div className="fixed inset-x-0 top-[68px] z-30 border-b border-[#e8ebee] bg-white px-5 py-4 shadow-lg lg:hidden">
            <Nav pathname={pathname} onNavigate={() => setMenuOpen(false)} />
            <SignOutButton />
          </div>
        )}
        <main className="mx-auto max-w-[1440px] px-5 py-7 md:px-8 md:py-9 xl:px-11">
          {children}
        </main>
      </div>
    </div>
  );
}

function SignOutButton() {
  const [error, setError] = useState("");

  async function signOut() {
    setError("");
    try {
      const { error: signOutError } = await createClient().auth.signOut();
      if (signOutError) {
        setError(signOutError.message);
        return;
      }
      window.location.assign("/login");
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Sign out failed. Please try again.");
    }
  }

  return (
    <div className="mt-3">
      {error && <p role="alert" className="mb-2 text-xs text-[#b65f50]">{error}</p>}
      <button
        type="button"
        onClick={() => void signOut()}
        className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-semibold text-[#697680] transition hover:bg-[#f6f8f7] hover:text-[#31414b]"
      >
        <LogOut size={16} />
        Sign out
      </button>
    </div>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#2f725f] text-white">
        <BookOpen size={19} strokeWidth={2.2} />
      </div>
      <div>
        <p className="text-[13px] font-bold tracking-[0.01em] text-[#25343e]">
          Semester<span className="text-[#397e69]">space</span>
        </p>
        {!compact && <p className="mt-0.5 text-[10px] tracking-wide text-[#8b949e]">STUDENT COMMAND CENTER</p>}
      </div>
    </Link>
  );
}

function Nav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="mt-10 flex flex-col gap-1">
      <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#9aa2a9]">
        Workspace
      </p>
      {navigation.map(({ label, href, icon: Icon }) => {
        const active = pathname === href || (href !== "/" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
              active
                ? "bg-[#edf4f0] text-[#2e715e]"
                : "text-[#697680] hover:bg-[#f6f8f7] hover:text-[#31414b]"
            }`}
          >
            <Icon size={17} strokeWidth={1.9} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
