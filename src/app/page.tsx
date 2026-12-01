"use client";

import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";

export default function HomePage() {
  const { user, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex flex-col">
      <header className="border-b border-white/10 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 font-bold text-white shadow-lg shadow-indigo-500/30">
              <Boxes className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">
              StockFlow
            </span>
          </div>

          <nav className="flex items-center gap-3">
            {!isLoading && user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400"
              >
                Ir al Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400"
                >
                  Registrarse
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-16">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            NestJS + JWT + Next.js App Router
          </div>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Gestión de Inventario y{" "}
            <span className="text-indigo-400">Productos</span> con
            Autenticación Segura
          </h1>

          <p className="text-lg text-slate-300 leading-relaxed">
            Plataforma full-stack con registro de usuarios, inicio de sesión
            mediante JWT, rutas protegidas y módulo CRUD completo sobre la
            entidad Productos.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {!isLoading && user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
              >
                Abrir mi Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
                >
                  Crear una cuenta
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Ya tengo cuenta
                </Link>
              </>
            )}
          </div>
        </div>

        <section className="mt-16 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <ShieldCheck className="mb-3 h-7 w-7 text-indigo-400" />
            <h2 className="text-base font-semibold">Autenticación JWT</h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Registro con hash bcrypt, inicio de sesión y validación de sesión
              mediante Bearer Tokens.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <Lock className="mb-3 h-7 w-7 text-emerald-400" />
            <h2 className="text-base font-semibold">Rutas Protegidas</h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Tanto los endpoints REST de NestJS como el dashboard en Next.js
              exigen autenticación válida.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <Boxes className="mb-3 h-7 w-7 text-amber-400" />
            <h2 className="text-base font-semibold">CRUD de Productos</h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Crea, consulta, filtra, edita y elimina productos con métricas en
              tiempo real sobre tu inventario.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
