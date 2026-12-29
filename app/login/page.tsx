"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, Field, inputClass, PageHeading, PrimaryButton } from "@/components/ui";

type Feedback = { kind: "error" | "success"; message: string };

export default function LoginPage() {
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("error") === "auth_callback") {
      setFeedback({
        kind: "error",
        message: "We couldn't confirm your sign-in link. Please sign in or request a new one.",
      });
    }
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    const supabase = createClient();

    try {
      if (mode === "signIn") {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (!data.session) throw new Error("Sign-in did not create a session. Please try again.");
        window.location.assign("/");
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
      if (data.session) {
        window.location.assign("/");
        return;
      }
      setFeedback({
        kind: "success",
        message: "Check your email for a confirmation link to finish creating your account.",
      });
    } catch (requestError) {
      setFeedback({
        kind: "error",
        message: requestError instanceof Error ? requestError.message : "Authentication failed. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const isSignIn = mode === "signIn";

  return (
    <>
      <PageHeading
        eyebrow="Your semester, in focus"
        title={isSignIn ? "Welcome back." : "Create your account."}
        description={isSignIn ? "Sign in to pick up where you left off." : "Start organizing your semester in one place."}
      />
      <Card className="mx-auto max-w-md">
        <form onSubmit={(event) => void submit(event)} className="space-y-4">
          <Field label="Email">
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Password">
            <input
              required
              type="password"
              autoComplete={isSignIn ? "current-password" : "new-password"}
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          </Field>
          {feedback && (
            <p
              role={feedback.kind === "error" ? "alert" : "status"}
              className={`rounded-xl px-3 py-2.5 text-sm ${
                feedback.kind === "error"
                  ? "bg-[#fbefed] text-[#a95348]"
                  : "bg-[#edf5f0] text-[#39775f]"
              }`}
            >
              {feedback.message}
            </p>
          )}
          <PrimaryButton type="submit" disabled={submitting} className="w-full justify-center">
            {submitting ? "Please wait..." : isSignIn ? "Sign in" : "Sign up"}
          </PrimaryButton>
        </form>
        <p className="mt-5 text-center text-sm text-[#78858d]">
          {isSignIn ? "New here?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(isSignIn ? "signUp" : "signIn");
              setFeedback(null);
            }}
            className="font-semibold text-[#397e69] hover:underline"
          >
            {isSignIn ? "Create an account" : "Sign in"}
          </button>
        </p>
      </Card>
    </>
  );
}
