import type { ReactNode } from "react";
import type { AttendanceStatus } from "@/lib/types";

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#668878]">
          {eyebrow}
        </p>
        <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#263540] md:text-[34px]">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#7b8790]">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function StatusBadge({ status }: { status: AttendanceStatus }) {
  const styles: Record<AttendanceStatus, string> = {
    Safe: "bg-[#e7f2eb] text-[#397b5e]",
    Borderline: "bg-[#fbf1dc] text-[#a27022]",
    "At risk": "bg-[#fae9e6] text-[#b85849]",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-[#e9ecef] bg-white p-5 md:p-6 ${className}`}>
      {children}
    </section>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2f725f] px-4 text-sm font-semibold text-white transition hover:bg-[#285f50] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center px-5 py-10 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f0f5f2] text-[#397e69]">
        <span className="text-xl">+</span>
      </div>
      <h3 className="text-sm font-semibold text-[#33434d]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-5 text-[#87919a]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2 text-xs font-semibold text-[#52616b]">
      {label}
      {children}
    </label>
  );
}

export const inputClass =
  "h-11 w-full rounded-xl border border-[#e3e7e9] bg-white px-3 text-sm font-normal text-[#34434e] outline-none transition placeholder:text-[#a8b0b6] focus:border-[#70a390] focus:ring-2 focus:ring-[#e5f0ea]";
