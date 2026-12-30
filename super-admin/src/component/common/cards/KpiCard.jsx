import React from "react";
import Card from "./Card";
import Badge from "../badges/Badge";
import { ArrowUpRight, ArrowDownRight } from "../icons";

const TONE_ICON_BG = {
  primary: "bg-brand-primary-subdued text-brand-primary",
  success: "bg-status-success-subdued text-status-success",
  warning: "bg-status-warning-subdued text-status-warning",
  danger: "bg-status-danger-subdued text-status-danger",
  info: "bg-status-info-subdued text-status-info",
};

export default function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendUp = true,
  tone = "primary",
  className = "",
  onClick,
}) {
  const iconTone = TONE_ICON_BG[tone] || TONE_ICON_BG.primary;

  return (
    <Card
      padding="md"
      onClick={onClick}
      className={`hover:border-border-emphasis transition-colors ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-text-muted truncate">{title}</p>
          <p className="text-xl sm:text-2xl font-semibold text-text-primary mt-1.5 tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-md shrink-0 ${iconTone}`}>
            {React.isValidElement(Icon) ? Icon : <Icon size={18} />}
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-border-subtle text-xs">
          {trend && (
            <Badge variant={trendUp ? "success" : "danger"}>
              {trendUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {trend}
            </Badge>
          )}
          {subtitle && <span className="text-text-muted truncate">{subtitle}</span>}
        </div>
      )}
    </Card>
  );
}
