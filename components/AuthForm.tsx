"use client";

import { z } from "zod";
import Link from "next/link";
import { toast } from "sonner";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  UserCredential,
} from "firebase/auth";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";

import { auth } from "@/firebase/client";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { signIn, signUp } from "@/lib/actions/auth.action";
import { authErrorMessage } from "@/lib/errors";

import FormField from "./FormField";
import Logo from "./Logo";

const authFormSchema = (type: FormType) =>
  z.object({
    name:
      type === "sign-up"
        ? z
            .string()
            .trim()
            .min(2, "Please enter your name (at least 2 characters).")
            .max(80, "Name must be under 80 characters.")
        : z.string().optional(),
    email: z
      .string()
      .trim()
      .min(1, "Please enter your email address.")
      .email("Please enter a valid email address, like name@example.com."),
    password:
      type === "sign-up"
        ? z
            .string()
            .min(6, "Password must be at least 6 characters.")
            .max(128, "Password must be under 128 characters.")
        : z.string().min(1, "Please enter your password."),
  });

type Notice = { kind: "error" | "success"; text: string } | null;

const AuthForm = ({ type }: { type: FormType }) => {
  const router = useRouter();
  const isSignIn = type === "sign-in";
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const formSchema = authFormSchema(type);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  // Starts the server session for a signed-in Firebase user and opens the dashboard.
  const startSession = async (credential: UserCredential, email: string) => {
    const idToken = await credential.user.getIdToken();
    const result = await signIn({ email, idToken });
    if (!result.success) throw new Error(result.message);

    router.replace("/");
    router.refresh();
  };

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setNotice(null);
    setLoading(true);

    let navigating = false;
    try {
      const email = data.email.trim();

      if (isSignIn) {
        const credential = await signInWithEmailAndPassword(auth, email, data.password);
        await startSession(credential, email);
        toast.success("Welcome back!");
        navigating = true;
        return;
      }

      const credential = await createUserWithEmailAndPassword(auth, email, data.password);
      const result = await signUp({
        uid: credential.user.uid,
        name: data.name!.trim(),
        email,
        password: data.password,
      });

      if (!result.success) {
        // Don't leave a login behind that has no account record.
        await credential.user.delete().catch(() => undefined);
        setNotice({ kind: "error", text: result.message });
        return;
      }

      try {
        await startSession(credential, email);
        toast.success("Your account is ready. Welcome to PrepWise!");
        navigating = true;
      } catch {
        toast.success("Your account is ready. Please sign in to continue.");
        router.push("/sign-in");
        navigating = true;
      }
    } catch (error) {
      console.error("Authentication failed:", error);
      setNotice({
        kind: "error",
        text: error instanceof Error && !("code" in error) && error.message
          ? error.message
          : authErrorMessage(error),
      });
    } finally {
      // Keep the spinner while the dashboard loads; stop it on every other path.
      if (!navigating) setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const email = form.getValues("email").trim();
    const valid = await form.trigger("email");
    if (!email || !valid) {
      setNotice({
        kind: "error",
        text: "Enter your email address above, then choose “Forgot password?” again.",
      });
      return;
    }

    setNotice(null);
    setResetting(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setNotice({
        kind: "success",
        text: `If an account exists for ${email}, we've sent a link to reset your password. Check your inbox and spam folder.`,
      });
    } catch (error) {
      setNotice({ kind: "error", text: authErrorMessage(error) });
    } finally {
      setResetting(false);
    }
  };

  const busy = loading || resetting;

  return (
    <div className="card-border auth-card">
      <div className="card flex flex-col gap-7 px-10 py-12 max-sm:px-6 max-sm:py-10">
        <div className="flex flex-col items-center gap-5 text-center">
          <span className="lg:hidden">
            <Logo size={40} />
          </span>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold">
              {isSignIn ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-light-400">
              {isSignIn
                ? "Sign in to continue your interview practice."
                : "Start practicing real interviews with an AI coach in minutes."}
            </p>
          </div>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            onChange={() => notice?.kind === "error" && setNotice(null)}
            className="form flex w-full flex-col gap-5"
            noValidate
            aria-busy={busy}
          >
            {!isSignIn && (
              <FormField
                control={form.control}
                name="name"
                label="Full name"
                placeholder="e.g. Priya Sharma"
                icon={UserRound}
                autoComplete="name"
              />
            )}

            <FormField
              control={form.control}
              name="email"
              label="Email"
              placeholder="name@example.com"
              type="email"
              icon={Mail}
              autoComplete="email"
            />

            <FormField
              control={form.control}
              name="password"
              label="Password"
              placeholder={isSignIn ? "Enter your password" : "At least 6 characters"}
              type="password"
              icon={LockKeyhole}
              autoComplete={isSignIn ? "current-password" : "new-password"}
              labelAction={
                isSignIn && (
                  <button
                    type="button"
                    className="text-sm font-medium text-cerulean-300 transition-colors hover:text-white disabled:opacity-60"
                    onClick={handleForgotPassword}
                    disabled={busy}
                  >
                    {resetting ? "Sending…" : "Forgot password?"}
                  </button>
                )
              }
            />

            {notice && (
              <div
                className={notice.kind === "error" ? "auth-notice auth-notice-error" : "auth-notice auth-notice-success"}
                role={notice.kind === "error" ? "alert" : "status"}
              >
                {notice.kind === "error" ? (
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                ) : (
                  <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                )}
                <span>{notice.text}</span>
              </div>
            )}

            <Button className="btn mt-1 min-h-12" type="submit" disabled={busy}>
              {loading ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden />
                  {isSignIn ? "Signing in…" : "Creating your account…"}
                </>
              ) : (
                <>
                  {isSignIn ? "Sign in" : "Create account"}
                  <ArrowRight aria-hidden />
                </>
              )}
            </Button>
          </form>
        </Form>

        <p className="text-center text-sm text-light-400">
          {isSignIn ? "New to PrepWise?" : "Already have an account?"}
          <Link
            href={isSignIn ? "/sign-up" : "/sign-in"}
            className="ml-1.5 font-semibold text-neon-100 transition-colors hover:text-white"
          >
            {isSignIn ? "Create an account" : "Sign in"}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AuthForm;
