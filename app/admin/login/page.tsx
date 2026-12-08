'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowLeft, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/primitives';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      const safeNext = nextUrl.startsWith('/admin') ? nextUrl : '/admin/dashboard';
      router.push(safeNext);
      router.refresh();
    } catch {
      setError('Unable to reach authentication server. Check database connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#EFEFF6] font-admin">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-[#0E0C28] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#5969FF]/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#FF407B]/15 blur-3xl" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-3 mb-8">
            <span className="w-10 h-10 rounded-xl bg-[#5969FF] text-white font-extrabold text-base flex items-center justify-center shadow-lg">
              HK
            </span>
            <div>
              <span className="block text-lg font-extrabold tracking-wider">BONPARA ADMIN</span>
              <span className="block text-xs text-[#7A80B4]">Enterprise Campaign Console</span>
            </div>
          </div>

          <h1 className="text-3xl font-bold leading-snug mb-4">
            Humayun Kabir Campaign Management Platform
          </h1>
          <p className="text-sm text-[#A4A8C6] leading-relaxed max-w-md">
            Centralized content publishing, ward governance, civic feedback triage, media
            management, and role-based access control for the Bonpara Pourashava campaign website.
          </p>
        </div>

        <div className="relative z-10 space-y-3 text-xs text-[#A4A8C6]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#25D5F2]" />
            <span>Argon2id authentication with server-side RBAC & immutable audit trail</span>
          </div>
          <p className="text-[#7A80B4]">Bonpara Pourashava • Natore</p>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center gap-3 mb-5">
            <span className="w-9 h-9 rounded-xl bg-[#0E0C28] text-white font-extrabold text-sm flex items-center justify-center shadow">
              HK
            </span>
            <div>
              <span className="block text-sm font-extrabold tracking-wider text-[#0E0C28]">
                BONPARA ADMIN
              </span>
              <span className="block text-[11px] text-[#71748D]">Campaign Management Console</span>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#71748D] hover:text-[#5969FF] mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Campaign Website
          </Link>

          <div className="bg-white rounded-xl border border-[#E6E6F2] shadow-lg p-6 sm:p-8">
            <div className="mb-6">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E5E8FF] text-[#5969FF] text-[11px] font-bold uppercase tracking-wider mb-2">
                Authorized Personnel Only
              </span>
              <h2 className="text-2xl font-bold text-[#3D405C]">Sign in to Console</h2>
              <p className="text-sm text-[#71748D] mt-1">
                Enter your administrator credentials to manage campaign content.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 rounded-lg bg-[#FFE6EE] border border-[#FF407B]/30 text-[#C41F53] text-xs font-medium flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#3D405C] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#9FA2B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@bonpara.org"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-md border border-[#D8DAE8] focus:border-[#5969FF] focus:outline-none focus:ring-2 focus:ring-[#5969FF]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3D405C] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#9FA2B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-10 py-2.5 text-sm rounded-md border border-[#D8DAE8] focus:border-[#5969FF] focus:outline-none focus:ring-2 focus:ring-[#5969FF]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9FA2B8] hover:text-[#3D405C]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" loading={loading} className="w-full py-2.5 mt-2">
                Sign In
              </Button>
            </form>

            <p className="mt-6 text-[11px] text-center text-[#71748D]">
              All administrative actions are logged for accountability and security compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#EFEFF6]" />}>
      <LoginForm />
    </Suspense>
  );
}
