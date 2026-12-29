"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setUnauthenticated } from "@/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCartSummary } from "@/store/cartSelectors";

export function SiteHeader() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { status } = useAppSelector((state) => state.auth);
  const { totalQuantity } = useAppSelector(selectCartSummary);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function handleLogout() {
    setLogoutError(null);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error(`Logout failed with HTTP ${response.status}.`);
      }
      dispatch(setUnauthenticated());
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Unable to end the authentication session.", error);
      setLogoutError("Could not log out. Please try again.");
    }
  }

  return (
    <header className="site-header">
      <Link className="brand" href="/products">
        Storefront
      </Link>
      <nav aria-label="Main navigation" className="site-nav">
        <Link href="/products">Products</Link>
        <Link
          aria-label={
            totalQuantity > 0
              ? `Cart, ${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`
              : "Cart"
          }
          className="cart-link"
          href="/cart"
        >
          <svg
            aria-hidden="true"
            className="cart-icon"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              d="M3 4h2l2.1 10.2a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.4L21 8H6"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
            <circle cx="10" cy="20" r="1.3" fill="currentColor" />
            <circle cx="18" cy="20" r="1.3" fill="currentColor" />
          </svg>
          <span>Cart</span>
          {totalQuantity > 0 ? (
            <span aria-hidden="true" className="cart-count">
              {totalQuantity}
            </span>
          ) : null}
        </Link>
        {status === "authenticated" ? (
          <button className="link-button" onClick={handleLogout} type="button">
            Log out
          </button>
        ) : (
          <Link href="/login">Log in</Link>
        )}
      </nav>
      {logoutError ? (
        <p className="header-error" role="alert">
          {logoutError}
        </p>
      ) : null}
    </header>
  );
}
