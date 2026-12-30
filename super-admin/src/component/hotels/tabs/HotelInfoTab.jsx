import React, { useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle,
  Mail,
  MapPin,
  Phone,
  Users,
  XCircle,
} from "@/component/common/icons";
import { Badge, Button, Card, ImagePreviewModal } from "@/component/common";

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5 min-w-0">
      <Icon size={15} className="text-text-muted mt-0.5 shrink-0" />
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs text-text-muted">{label}</p>
        <div className="text-sm font-semibold text-text-primary break-words">
          {value || "—"}
        </div>
      </div>
    </div>
  );
}

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "HT";

export default function HotelInfoTab({ hotel, onToggleStatus, toggling }) {
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!hotel) return null;

  const formattedDate = hotel.createdAt
    ? new Date(hotel.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

  return (
    <>
    <Card className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border-subtle">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={() => hotel.logoUrl && setPreviewOpen(true)}
            disabled={!hotel.logoUrl}
            title={hotel.logoUrl ? "Click to preview logo" : undefined}
            className={`w-11 h-11 rounded-md bg-brand-primary-subdued text-brand-primary font-semibold text-sm flex items-center justify-center shrink-0 overflow-hidden border border-border-subtle ${
              hotel.logoUrl ? "cursor-pointer hover:opacity-85 transition-opacity" : "cursor-default"
            }`}
          >
            {hotel.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={hotel.logoUrl}
                alt={hotel.name}
                className="w-full h-full object-cover"
              />
            ) : (
              getInitials(hotel.name)
            )}
          </button>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-text-primary truncate">{hotel.name}</h2>
            <p className="text-xs text-text-muted truncate">
              {hotel.slug} • {hotel.city}, {hotel.state}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            text={hotel.isActive ? "Deactivate" : "Activate"}
            variant={hotel.isActive ? "danger" : "primary"}
            size="sm"
            leftIcon={hotel.isActive ? <XCircle size={15} /> : <CheckCircle size={15} />}
            isLoading={toggling}
            onClick={onToggleStatus}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
        <DetailItem icon={Phone} label="Phone" value={hotel.phone} />
        <DetailItem icon={Mail} label="Email" value={hotel.email} />
        <DetailItem
          icon={MapPin}
          label="City / State"
          value={`${hotel.city}, ${hotel.state}`}
        />

        <DetailItem icon={Building2} label="Address" value={hotel.address} />
        <DetailItem
          icon={MapPin}
          label="Pincode / Country"
          value={`${hotel.country} - ${hotel.pincode}`}
        />
        <DetailItem
          icon={MapPin}
          label="Coordinates"
          value={
            hotel.latitude && hotel.longitude ? (
              <a
                href={`https://www.google.com/maps?q=${hotel.latitude},${hotel.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-accent hover:underline"
              >
                {hotel.latitude}, {hotel.longitude}
              </a>
            ) : (
              "—"
            )
          }
        />

        <DetailItem icon={Calendar} label="Created On" value={formattedDate} />
        <DetailItem icon={Users} label="Total Staff" value={String(hotel.staffCount ?? 0)} />
        <DetailItem
          icon={CheckCircle}
          label="Account Status"
          value={<Badge status={hotel.status} />}
        />
      </div>
    </Card>

    <ImagePreviewModal
      isOpen={previewOpen}
      onClose={() => setPreviewOpen(false)}
      src={hotel.logoUrl}
      alt={hotel.name}
      title={hotel.name}
      subtitle="Hotel Logo"
    />
    </>
  );
}
