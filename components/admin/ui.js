"use client";

import { useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import {
  AdminRowsSkeleton,
  AdminDashboardSkeleton,
  AdminFormSkeleton,
} from "@/components/skeletons";

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="page-header-actions">{children}</div>}
    </div>
  );
}

export function Modal({ title, onClose, children, footer, size = "md" }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className={`modal modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3>{title}</h3>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, required, hint, error, wide, children }) {
  return (
    <div className={`field ${wide ? "field-wide" : ""}`}>
      {label && (
        <label>
          {label} {required && <span className="req">*</span>}
        </label>
      )}
      {children}
      {hint && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export function Loading({ variant = "rows", rows = 5 }) {
  if (variant === "dashboard") return <AdminDashboardSkeleton />;
  if (variant === "form") return <AdminFormSkeleton />;
  return <AdminRowsSkeleton rows={rows} />;
}

export function EmptyState({ title = "Nothing here yet", text, children }) {
  return (
    <div className="state-box">
      <Inbox size={34} />
      <strong>{title}</strong>
      {text && <span>{text}</span>}
      {children}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="alert alert-error" role="alert">
      <span style={{ flex: 1 }}>{message}</span>
      {onRetry && (
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={onRetry}
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function Pagination({ page, pageSize, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="pagination">
      <span>
        Showing {from}–{to} of {total}
      </span>
      <div className="pagination-btns">
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={16} /> Prev
        </button>
        <span className="page-indicator">
          {page} / {pages}
        </span>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export function Badge({ tone = "gray", children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

const ENQUIRY_TONE = {
  new: "blue",
  contacted: "cyan",
  interested: "purple",
  payment_pending: "amber",
  payment_verified: "teal",
  enrolled: "green",
  not_interested: "gray",
};
export function EnquiryBadge({ status, label }) {
  return <Badge tone={ENQUIRY_TONE[status] || "gray"}>{label}</Badge>;
}

const STUDENT_TONE = {
  active: "green",
  inactive: "gray",
  completed: "blue",
  suspended: "red",
};
export function StudentBadge({ status, label }) {
  return <Badge tone={STUDENT_TONE[status] || "gray"}>{label}</Badge>;
}

const PAY_TONE = {
  pending: "amber",
  partial: "cyan",
  paid: "green",
  refunded: "gray",
};
export function PaymentBadge({ status, label }) {
  return <Badge tone={PAY_TONE[status] || "gray"}>{label}</Badge>;
}

export function Switch({ checked, onChange, label, disabled }) {
  return (
    <label className={`switch ${disabled ? "disabled" : ""}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <span className="switch-track" aria-hidden="true" />
      {label && <span className="switch-label">{label}</span>}
    </label>
  );
}

export function Select({ value, onChange, options, placeholder, ...rest }) {
  return (
    <select
      className="input"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
