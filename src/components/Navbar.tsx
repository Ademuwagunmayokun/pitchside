"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Receipt, Ticket } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { getLocalOrders } from "@/lib/orders";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Matches", href: "/matches" },
  { label: "Competitions", href: "/competitions" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Contact", href: "/contact" },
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
    <header className="sticky top-0 z-40 w-full">
      {/* Slim Top Announcement Bar */}
      <div className="bg-[#09575c] text-white px-4 py-2 text-center text-xs font-medium tracking-wide">
        <span>{BUSINESS_CONFIG.brand.announcementBar}</span>
        <span className="hidden sm:inline text-[#2cc7a1] mx-2">•</span>
        <span className="hidden sm:inline text-white/85">
          Manual payment verification &amp; direct email ticket dispatch
        </span>
      </div>

      {/* Main Sticky Navigation */}
      <nav
        aria-label="Primary navigation"
        className="bg-white/95 backdrop-blur-sm border-b border-[#dfe3e3]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <div className="h-9 w-9 rounded-lg bg-[#09575c] flex items-center justify-center transition-colors group-hover:bg-[#095c51]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-[#2cc7a1]"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="16"
                  rx="2.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <line
                  x1="12"
                  y1="4"
                  x2="12"
                  y2="20"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-2xl font-bold uppercase tracking-tight text-[#09575c]">
                {BUSINESS_CONFIG.brand.name}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#565c5d] font-medium">
                Matchday Tickets
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href.startsWith("/#")
                    ? false
                    : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive
                      ? "text-[#09575c] font-semibold"
                      : "text-[#565c5d] hover:text-[#09575c]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/orders"
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                pathname === "/orders"
                  ? "border-[#09575c] bg-[#09575c]/5 text-[#09575c]"
                  : "border-[#dfe3e3] bg-white text-[#565c5d] hover:border-[#09575c]/40 hover:text-[#09575c]"
              }`}
              title="Local browser demonstration order history"
            >
              <Receipt className="h-3.5 w-3.5 text-[#09575c]" />
              <span>My Orders</span>
              {orderCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2cc7a1]/20 px-1.5 text-[10px] font-bold text-[#09575c]">
                  {orderCount}
                </span>
              )}
            </Link>

            <Link
              href="/matches"
              className="inline-flex items-center gap-2 rounded-lg bg-[#09575c] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#095c51]"
            >
              <Ticket className="h-3.5 w-3.5 text-[#2cc7a1]" />
              <span>Get Tickets</span>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center rounded-lg border border-[#dfe3e3] p-2 text-[#09575c] hover:bg-[#efefef] transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#dfe3e3] bg-white px-4 py-4 space-y-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#565c5d] hover:bg-[#efefef] hover:text-[#09575c] transition-colors"
              >
                {item.label}
              </Link>
            ))}

            <div className="pt-3 border-t border-[#dfe3e3] flex flex-col gap-2.5">
              <Link
                href="/orders"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-between rounded-lg border border-[#dfe3e3] px-3.5 py-2.5 text-sm font-medium text-[#565c5d]"
              >
                <span className="inline-flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-[#09575c]" />
                  My Orders (Local Demo)
                </span>
                {orderCount > 0 && (
                  <span className="rounded-full bg-[#2cc7a1]/20 px-2 py-0.5 text-xs font-bold text-[#09575c]">
                    {orderCount}
                  </span>
                )}
              </Link>
              <Link
                href="/matches"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#09575c] px-4 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors"
              >
                <Ticket className="h-4 w-4 text-[#2cc7a1]" />
                <span>Get Tickets</span>
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
