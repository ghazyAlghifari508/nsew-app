"use client";

// NSEW Phase 2 — Login page (`/login`)
//
// Now uses Supabase Auth (signInWithPassword) instead of mock credentials.
// On success, the AuthProvider detects the session change and fetches the
// user profile, which triggers the store's LOGIN dispatch automatically.
// The UI behavior is preserved: inline validation, credential-mismatch error,
// email retention on failure.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";

import { loginSchema, type LoginInput } from "@/lib/validation";
import { createClient } from "@/lib/supabase/client";
import { matchCredentials } from "@/lib/derivations";
import { useStore } from "@/lib/store/AppStoreProvider";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

/** Message shown on a credential mismatch (R3.6). */
const CREDENTIAL_ERROR = "email or password is incorrect";

export default function LoginPage() {
  const router = useRouter();
  const { dispatch } = useStore();
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onValidSubmit(values: LoginInput) {
    setAuthError(null);
    setIsSubmitting(true);

    try {
      // Check if Supabase is configured
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseKey) {
        // Real Supabase Auth
        const supabase = createClient();
        if (!supabase) {
          // Fallback if client creation failed
          const user = matchCredentials(values.email, values.password);
          if (user === null) {
            setAuthError(CREDENTIAL_ERROR);
            setIsSubmitting(false);
            return;
          }
          dispatch({ type: "LOGIN", userId: user.id });
          router.push("/dashboard");
          return;
        }

        const { error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });

        if (error) {
          setAuthError(CREDENTIAL_ERROR);
          setIsSubmitting(false);
          return;
        }

        // Success — AuthProvider detects session change, updates store.
        router.push("/dashboard");
        router.refresh();
      } else {
        // Fallback: mock login (Supabase not configured)
        const user = matchCredentials(values.email, values.password);
        if (user === null) {
          setAuthError(CREDENTIAL_ERROR);
          setIsSubmitting(false);
          return;
        }
        dispatch({ type: "LOGIN", userId: user.id });
        router.push("/dashboard");
      }
    } catch {
      setAuthError("An unexpected error occurred. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
          </span>
          <CardTitle>Sign in to NSEW</CardTitle>
          <CardDescription>
            Enter your credentials to access the Northern School of Esoteric
            Wisdom.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onValidSubmit)}
              noValidate
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        inputMode="email"
                        autoComplete="username"
                        placeholder="you@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        autoComplete="current-password"
                        placeholder="Your password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {authError !== null ? (
                <p
                  role="alert"
                  className="text-[0.8rem] font-medium text-destructive"
                >
                  {authError}
                </p>
              ) : null}

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
