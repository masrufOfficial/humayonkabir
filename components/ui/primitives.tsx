'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Loader2, AlertTriangle, Inbox, X } from 'lucide-react';

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-[#151332] rounded-lg border border-[#E6E6F2] dark:border-[#26244C] shadow-admin-card',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'px-5 py-4 border-b border-[#E6E6F2] dark:border-[#26244C] flex flex-wrap items-center justify-between gap-3',
        className
      )}
    >
      <div>
        <h3 className="text-[15px] font-semibold text-[#3D405C] dark:text-slate-100">{title}</h3>
        {subtitle && (
          <p className="text-xs text-[#71748D] dark:text-slate-400 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}) {
  const variants = {
    primary: 'bg-[#5969FF] hover:bg-[#4554E8] text-white border border-transparent shadow-sm',
    secondary:
      'bg-[#EFEFF6] hover:bg-[#E2E2F0] text-[#3D405C] dark:bg-[#242849] dark:hover:bg-[#2E335C] dark:text-slate-100 border border-transparent',
    outline:
      'bg-white dark:bg-transparent hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42] text-[#3D405C] dark:text-slate-200 border border-[#D8DAE8] dark:border-[#32305E]',
    danger: 'bg-[#FF407B] hover:bg-[#E62E68] text-white border border-transparent shadow-sm',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white border border-transparent shadow-sm',
    ghost: 'bg-transparent hover:bg-[#EFEFF6] dark:hover:bg-[#242849] text-[#71748D] dark:text-slate-300',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-[#5969FF]/40 disabled:opacity-55 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Badge({
  variant = 'default',
  className,
  children,
}: {
  variant?: 'default' | 'brand' | 'success' | 'warning' | 'danger' | 'cyan';
  className?: string;
  children: React.ReactNode;
}) {
  const variants = {
    default: 'bg-[#EFEFF6] text-[#71748D] dark:bg-[#242849] dark:text-slate-300',
    brand: 'bg-[#E5E8FF] text-[#5969FF] dark:bg-[#5969FF]/20 dark:text-[#8E9AFF]',
    success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    warning: 'bg-[#FFF4DE] text-[#B87D00] dark:bg-[#FFC750]/20 dark:text-[#FFC750]',
    danger: 'bg-[#FFE6EE] text-[#FF407B] dark:bg-[#FF407B]/20 dark:text-[#FF7AA3]',
    cyan: 'bg-[#DDF7FA] text-[#0E93AC] dark:bg-[#25D5F2]/20 dark:text-[#25D5F2]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Input({
  label,
  error,
  hint,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-semibold text-[#3D405C] dark:text-slate-200">
          {label}
          {props.required && <span className="text-[#FF407B] ml-1">*</span>}
        </label>
      )}
      <input
        className={cn(
          'w-full rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28] px-3 py-2 text-sm text-[#3D405C] dark:text-slate-100 placeholder:text-[#9FA2B8] focus:border-[#5969FF] focus:outline-none focus:ring-2 focus:ring-[#5969FF]/20 transition-colors',
          error && 'border-[#FF407B] focus:border-[#FF407B] focus:ring-[#FF407B]/20',
          className
        )}
        {...props}
      />
      {hint && !error && <p className="text-[11px] text-[#71748D] dark:text-slate-400">{hint}</p>}
      {error && <p className="text-xs text-[#FF407B]">{error}</p>}
    </div>
  );
}

export function Textarea({
  label,
  error,
  hint,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-semibold text-[#3D405C] dark:text-slate-200">
          {label}
          {props.required && <span className="text-[#FF407B] ml-1">*</span>}
        </label>
      )}
      <textarea
        className={cn(
          'w-full rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28] px-3 py-2 text-sm text-[#3D405C] dark:text-slate-100 placeholder:text-[#9FA2B8] focus:border-[#5969FF] focus:outline-none focus:ring-2 focus:ring-[#5969FF]/20 transition-colors',
          error && 'border-[#FF407B]',
          className
        )}
        {...props}
      />
      {hint && !error && <p className="text-[11px] text-[#71748D] dark:text-slate-400">{hint}</p>}
      {error && <p className="text-xs text-[#FF407B]">{error}</p>}
    </div>
  );
}

export function Select({
  label,
  error,
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-semibold text-[#3D405C] dark:text-slate-200">
          {label}
          {props.required && <span className="text-[#FF407B] ml-1">*</span>}
        </label>
      )}
      <select
        className={cn(
          'w-full rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28] px-3 py-2 text-sm text-[#3D405C] dark:text-slate-100 focus:border-[#5969FF] focus:outline-none focus:ring-2 focus:ring-[#5969FF]/20 transition-colors',
          error && 'border-[#FF407B]',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-[#FF407B]">{error}</p>}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#3D405C] dark:text-white tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-[#71748D] dark:text-slate-400 mt-1">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-[#E2E4F0] dark:bg-[#24224A]',
        className
      )}
    />
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-12 px-6 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-full bg-[#EFEFF6] dark:bg-[#242849] flex items-center justify-center text-[#71748D] mb-3">
        <Inbox className="w-6 h-6" />
      </div>
      <h4 className="text-sm font-semibold text-[#3D405C] dark:text-slate-200">{title}</h4>
      {description && (
        <p className="text-xs text-[#71748D] dark:text-slate-400 mt-1 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 text-rose-700 dark:text-rose-300 text-sm">
        <AlertTriangle className="w-5 h-5 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-2xl',
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-[#0E0C28]/60 backdrop-blur-xs" onClick={onClose} />
      <div
        className={cn(
          'relative z-10 w-full bg-white dark:bg-[#151332] rounded-t-2xl sm:rounded-xl border border-[#E6E6F2] dark:border-[#26244C] shadow-2xl sm:my-8 overflow-hidden',
          maxWidth
        )}
      >
        <div className="px-4 sm:px-6 py-4 border-b border-[#E6E6F2] dark:border-[#26244C] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#3D405C] dark:text-white truncate">{title}</h3>
            {subtitle && (
              <p className="text-xs text-[#71748D] dark:text-slate-400 mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#71748D] hover:bg-[#EFEFF6] dark:hover:bg-[#242849] shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 sm:p-6 max-h-[82vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-sm text-[#71748D] dark:text-slate-300 leading-relaxed mb-6">{message}</p>
      <div className="flex items-center justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant={danger ? 'danger' : 'primary'}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
