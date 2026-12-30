import React from "react";
import Link from "next/link";
import { Building2, Mail, Phone, MapPin } from "@/component/common/icons";

export default function Footer() {
  return (
    <footer id="contact" className="bg-brand-primary text-text-inverted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-md bg-brand-primary-emphasis border border-border-default/20 flex items-center justify-center">
                <Building2 size={18} />
              </div>
              <span className="text-base font-semibold tracking-tight">HotelSuite</span>
            </Link>
            <p className="text-xs sm:text-sm text-text-inverted-muted leading-relaxed">
              Curated boutique hotels, luxury suites, and seamless stays across top destinations.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-sm font-semibold mb-3">Explore</h3>
            <ul className="space-y-2 text-xs sm:text-sm text-text-inverted-muted">
              <li>
                <a href="#home" className="hover:text-text-inverted transition">
                  Home
                </a>
              </li>
              <li>
                <a href="#rooms" className="hover:text-text-inverted transition">
                  Rooms & Suites
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-text-inverted transition">
                  Amenities & Features
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold mb-3">Policies</h3>
            <ul className="space-y-2 text-xs sm:text-sm text-text-inverted-muted">
              <li>
                <a href="#rooms" className="hover:text-text-inverted transition">
                  Cancellation Policy
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-text-inverted transition">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-text-inverted transition">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold mb-3">Contact Us</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-text-inverted-muted">
              <li className="flex items-center gap-2">
                <Phone size={14} className="shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="shrink-0" />
                <span>hello@hotelsuite.com</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={14} className="shrink-0 mt-0.5" />
                <span>MG Road, Bengaluru, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border-default/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-inverted-muted">
          <p>&copy; {new Date().getFullYear()} HotelSuite. All rights reserved.</p>
          <p>Crafted for modern hospitality.</p>
        </div>
      </div>
    </footer>
  );
}
