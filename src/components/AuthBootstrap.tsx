"use client";

import { useEffect, type ReactNode } from "react";
import { useAppDispatch } from "@/store/hooks";
import {
  setAuthenticated,
  setUnauthenticated,
} from "@/features/auth/authSlice";

interface AuthBootstrapProps {
  children: ReactNode;
}

function isSessionPayload(
  value: unknown,
): value is { authenticated: boolean; email: string | null } {
  if (typeof value !== "object" || value === null) return false;
  return (
    "authenticated" in value &&
    typeof value.authenticated === "boolean" &&
    "email" in value &&
    (typeof value.email === "string" || value.email === null)
  );
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const controller = new AbortController();

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Session check failed with HTTP ${response.status}.`);
        }

        const payload: unknown = await response.json();
        if (!isSessionPayload(payload)) {
          throw new Error("Session service returned an invalid response.");
        }

        if (payload.authenticated && payload.email) {
          dispatch(setAuthenticated(payload.email));
        } else {
          dispatch(setUnauthenticated());
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Unable to restore the authentication session.", error);
        dispatch(setUnauthenticated());
      }
    }

    void loadSession();
    return () => controller.abort();
  }, [dispatch]);

  return children;
}
