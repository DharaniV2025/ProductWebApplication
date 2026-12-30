"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { setAuthenticated } from "@/features/auth/authSlice";
import { useAppDispatch } from "@/store/hooks";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload: unknown = await response.json();

      if (response.status === 401) {
        setError("The email or password is incorrect.");
        return;
      }
      if (!response.ok) {
        const serverMessage =
          typeof payload === "object" &&
          payload !== null &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : `Login failed with HTTP ${response.status}.`;
        throw new Error(serverMessage);
      }

      if (
        typeof payload !== "object" ||
        payload === null ||
        !("email" in payload) ||
        typeof payload.email !== "string"
      ) {
        throw new Error("Login service returned an invalid response.");
      }

      dispatch(setAuthenticated(payload.email));
      router.replace("/products");
      router.refresh();
    } catch (caughtError) {
      console.error("Unable to log in.", caughtError);
      setError(
        caughtError instanceof TypeError
          ? "Unable to reach the login service. Check that the application is running and try again."
          : caughtError instanceof Error
            ? caughtError.message
            : "Login could not be completed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page-shell login-shell">
      <section aria-labelledby="login-title" className="login-panel">
        <p className="eyebrow">Welcome back</p>
        <h1 id="login-title">Sign in to your account</h1>
        <p className="muted">
          Use the demo account to browse products and manage your cart.
        </p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              autoComplete="username"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <button
            className="button"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="demo-credentials">
          Demo credentials: <strong>admin@test.com</strong> /{" "}
          <strong>admin123</strong>
        </p>
      </section>
    </main>
  );
}
