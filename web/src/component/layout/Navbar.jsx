import React, { useState } from "react";
import Link from "next/link";
import { Building2, Menu, X } from "@/component/common/icons";
import { Button } from "@/component/common";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Rooms", href: "#rooms" },
  { label: "Features", href: "#features" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-surface-elevated border-b border-border-default">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-md bg-brand-primary text-text-inverted flex items-center justify-center">
            <Building2 size={18} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-text-primary">HotelSuite</p>
            <p className="text-xs text-text-muted">Luxury Stays</p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-text-secondary hover:text-brand-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <Button text="Sign In" variant="ghost" size="md" href="#contact" />
          <Button text="Book Now" variant="primary" size="md" href="#rooms" />
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-md text-text-secondary hover:bg-surface-subtle transition"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border-subtle bg-surface-elevated px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-md text-sm font-medium text-text-secondary hover:bg-surface-subtle hover:text-brand-primary transition"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-border-subtle">
            <Button text="Sign In" variant="outline" size="md" href="#contact" className="flex-1" />
            <Button text="Book Now" variant="primary" size="md" href="#rooms" className="flex-1" />
          </div>
        </div>
      )}
    </header>
  );
}
