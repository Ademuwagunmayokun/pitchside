"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { HelpCircle, Menu, User, X } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { getLocalOrders } from "@/lib/orders";

const NAV_LINKS = [
  { label: "Matches", href: "/matches" },
  { label: "Competitions", href: "/competitions" },
  { label: "How It Works", href: "/#how-it-works" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    const syncCount = () => {
      setOrderCount(getLocalOrders().length);
    };
    syncCount();
    window.addEventListener("storage", syncCount);
    window.addEventListener("pitchside-orders-updated", syncCount);
    return () => {
      window.removeEventListener("storage", syncCount);
      window.removeEventListener("pitchside-orders-updated", syncCount);
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#546EE5] text-white">
      {/* Slim Top Micro-Notice matching Hellotickets top bar */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-2 text-[11px] text-white/90 leading-snug">
        {BUSINESS_CONFIG.brand.fullName} is a football matchday ticket marketplace.
        Ticket prices are listed in USD and verified manually via Bitcoin (BTC).
      </div>

      {/* Main Header Row */}
      <nav
        aria-label="Primary navigation"
        className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-8">
          {/* Clean Wordmark */}
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-white shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            {BUSINESS_CONFIG.brand.name.charAt(0) +
              BUSINESS_CONFIG.brand.name.slice(1).toLowerCase()}
          </Link>

          {/* Subtle Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((item) => {
              const isActive =
                !item.href.startsWith("/#") && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive
                      ? "text-white underline underline-offset-4"
                      : "text-white/85 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Utilities matching Hellotickets screenshot */}
        <div className="hidden md:flex items-center gap-5 text-sm font-medium">
          <span className="inline-flex items-center gap-2 text-white/95 text-xs sm:text-sm">
            <span
              aria-hidden="true"
              className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] leading-none"
            >
              🇺🇸
            </span>
            <span>United States (USD)</span>
          </span>

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-white/90 hover:text-white transition-colors"
          >
            <HelpCircle className="h-4 w-4" />
            <span>Help</span>
          </Link>

          <Link
            href="/orders"
            className="inline-flex items-center gap-2 rounded border border-white/75 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-white/10 transition-colors"
          >
            <User className="h-4 w-4" />
            <span>My Orders</span>
            {orderCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#546EE5]">
                {orderCount}
              </span>
            )}
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center rounded border border-white/40 p-1.5 text-white hover:bg-white/10 transition-colors"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/20 bg-[#445CD1] px-4 py-4 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block rounded px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            Home
          </Link>
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="block rounded px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            Help &amp; Contact
          </Link>
          <Link
            href="/orders"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded border border-white/50 px-3 py-2 text-sm font-medium text-white mt-2"
          >
            <span>My Orders</span>
            {orderCount > 0 && (
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#546EE5]">
                {orderCount}
              </span>
            )}
          </Link>
        </div>
      )}
    </header>
  );
}
