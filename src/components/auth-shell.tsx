import Link from "next/link";
import { Boxes, CheckCircle2, Lock, ShieldCheck } from "lucide-react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[#F6F7F9] lg:grid lg:grid-cols-12">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0B1020] p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(99, 102, 241, 0.35), transparent 45%), radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.18), transparent 45%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
              <Boxes className="h-5 w-5 text-indigo-300" />
            </div>
            <div>
              <span className="text-lg font-semibold tracking-tight text-white">
                StockFlow
              </span>
              <span className="ml-2 rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-200 ring-1 ring-indigo-400/30">
                Inventario
              </span>
            </div>
          </Link>

          <div className="mt-14 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
              Control operativo de productos
            </p>
            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white">
              Administra tu catálogo, existencias y valorización desde un solo
              lugar.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Arquitectura full-stack con NestJS y Next.js protegida mediante
              tokens JWT y persistencia en tiempo real por usuario.
            </p>
          </div>

          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-medium text-slate-300">
                Estado del sistema
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                API JWT Activa
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4">
              <div>
                <p className="text-[11px] text-slate-400">Entidad</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  Productos
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Operaciones</p>
                <p className="mt-1 font-mono text-sm font-semibold text-white">
                  CRUD
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Seguridad</p>
                <p className="mt-1 text-sm font-semibold text-indigo-300">
                  Bearer JWT
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-3 border-t border-white/10 pt-6 text-xs text-slate-300">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-indigo-300" />
            <span>Contraseñas cifradas con bcrypt y validación por DTO</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-emerald-300" />
            <span>Rutas privadas protegidas en backend y dashboard</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-sky-300" />
            <span>Métricas automáticas de stock y valor de inventario</span>
          </div>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-8 lg:col-span-7 lg:px-14">
        <div className="mx-auto w-full max-w-[420px]">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white">
                <Boxes className="h-5 w-5" />
              </div>
              <span className="text-base font-bold text-slate-900">
                StockFlow
              </span>
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-[0_8px_30px_rgb(15,23,42,0.06)] sm:p-9">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
            </div>

            {children}
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            StockFlow · Gestión de Productos con NestJS y Next.js
          </p>
        </div>
      </main>
    </div>
  );
}
