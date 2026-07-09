"use client";

import * as React from "react";
import Link from "next/link";
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Button } from "../ui/button";
import { Menu, X } from "lucide-react";

function NavBar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navLinks = [
    { href: "#features", label: "Features" },
    { href: "#how-it-works", label: "How it works" },
    { href: "#pricing", label: "Pricing" },
    { href: "#reviews", label: "Reviews" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-5 px-4 py-4 sm:px-6 max-w-7xl mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <Link href="/" className="text-2xl font-bold tracking-tight text-slate-900">
            Nex<span className="text-orange-400">Sched</span>
          </Link>
        </div>

        {/* Desktop nav links */}
        <ul className="hidden items-center gap-6 text-sm font-medium text-neutral-600 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a className="transition hover:text-orange-400" href={link.href}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Desktop auth buttons */}
        <div className="hidden md:flex items-center gap-3">
          <SignedOut>
            <SignInButton mode="redirect">
              <Button
                variant="outline"
                className="rounded-full border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50"
              >
                Sign in
              </Button>
            </SignInButton>
            <SignUpButton mode="redirect">
              <Button className="rounded-full bg-orange-400 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-400/20 transition hover:-translate-y-0.5 hover:bg-orange-400/90">
                Sign up
              </Button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>

        {/* Mobile: auth + hamburger */}
        <div className="flex md:hidden items-center gap-3">
          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-md text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/60 bg-white/95 px-4 py-4 flex flex-col gap-4">
          <ul className="flex flex-col gap-3 text-sm font-medium text-neutral-600">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  className="block py-1 transition hover:text-orange-400"
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <SignedOut>
            <div className="flex flex-col gap-2 pt-2 border-t">
              <SignInButton mode="redirect">
                <Button variant="outline" className="w-full rounded-full">
                  Sign in
                </Button>
              </SignInButton>
              <SignUpButton mode="redirect">
                <Button className="w-full rounded-full bg-orange-400 text-white hover:bg-orange-400/90">
                  Sign up
                </Button>
              </SignUpButton>
            </div>
          </SignedOut>
        </div>
      )}
    </header>
  );
}

export default NavBar;
