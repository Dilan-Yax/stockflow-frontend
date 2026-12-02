"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ChevronRight,
  DollarSign,
  Layers,
  Loader2,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { DeleteModal } from "@/components/delete-modal";
import {
  PRODUCT_CATEGORIES,
  ProductModal,
} from "@/components/product-modal";
import { useAuth } from "@/context/auth-context";
import { ApiError, productsApi } from "@/lib/api";
import type { Product, ProductFormData, ProductsSummary } from "@/types";

const EMPTY_SUMMARY: ProductsSummary = {
  totalProducts: 0,
  activeProducts: 0,
  totalUnits: 0,
  inventoryValue: 0,
  lowStockCount: 0,
};

const CATEGORY_BADGES: Record<string, string> = {
  Electrónica: "bg-indigo-50 text-indigo-700 ring-indigo-200/70",
  Oficina: "bg-sky-50 text-sky-700 ring-sky-200/70",
  Accesorios: "bg-violet-50 text-violet-700 ring-violet-200/70",
  Software: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  Hogar: "bg-amber-50 text-amber-700 ring-amber-200/70",
  Otros: "bg-slate-100 text-slate-700 ring-slate-200/70",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, token, isLoading, logout } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [summary, setSummary] = useState<ProductsSummary>(EMPTY_SUMMARY);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isLoading && (!user || !token)) {
      router.replace("/login");
    }
  }, [isLoading, user, token, router]);

  const fetchProducts = useCallback(async () => {
    if (!token) return;
    try {
      const data = await productsApi.list(token, {
        search,
        category: categoryFilter,
        status: statusFilter,
      });
      setProducts(data.items);
      setSummary(data.summary);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        router.replace("/login");
        return;
      }
      setBanner({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Error al cargar los productos.",
      });
    } finally {
      setLoadingProducts(false);
    }
  }, [token, search, categoryFilter, statusFilter, logout, router]);

  useEffect(() => {
    let cancelled = false;
    if (isLoading || !token) return;

    async function load() {
      try {
        const data = await productsApi.list(token as string, {
          search,
          category: categoryFilter,
          status: statusFilter,
        });
        if (!cancelled) {
          setProducts(data.items);
          setSummary(data.summary);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          logout();
          router.replace("/login");
          return;
        }
        setBanner({
          type: "error",
          text:
            err instanceof Error
              ? err.message
              : "Error al cargar los productos.",
        });
      } finally {
        if (!cancelled) {
          setLoadingProducts(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isLoading, token, search, categoryFilter, statusFilter, logout, router]);

  const visibleProducts = useMemo(() => {
    if (!lowStockOnly) return products;
    return products.filter((p) => p.stock <= 5);
  }, [products, lowStockOnly]);

  const hasActiveFilters = Boolean(
    search || categoryFilter || statusFilter || lowStockOnly,
  );

  function resetFilters() {
    setSearch("");
    setCategoryFilter("");
    setStatusFilter("");
    setLowStockOnly(false);
  }

  async function handleSaveProduct(formData: ProductFormData) {
    if (!token) return;
    if (editingProduct) {
      await productsApi.update(token, editingProduct.id, formData);
      setBanner({
        type: "success",
        text: `Producto "${formData.name}" actualizado correctamente.`,
      });
    } else {
      await productsApi.create(token, formData);
      setBanner({
        type: "success",
        text: `Producto "${formData.name}" agregado al inventario.`,
      });
    }
    await fetchProducts();
  }

  async function handleDeleteProduct(id: number) {
    if (!token) return;
    try {
      await productsApi.remove(token, id);
      setBanner({
        type: "success",
        text: "Producto eliminado del catálogo.",
      });
      await fetchProducts();
    } catch (err) {
      setBanner({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "No se pudo eliminar el producto.",
      });
    }
  }

  function handleLogout() {
    logout();
    router.push("/login");
  }

  if (isLoading || !user || !token) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F6F7F9] text-slate-600">
        <Loader2 className="h-7 w-7 animate-spin text-slate-900" />
        <p className="text-sm font-medium">Verificando sesión segura...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F6F7F9] text-slate-900">
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white lg:flex">
        <div>
          <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-xs">
              <Boxes className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-950">
                StockFlow
              </p>
              <p className="text-[11px] font-medium text-slate-400">
                Panel de Inventario
              </p>
            </div>
          </div>

          <div className="px-3 py-5">
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Vistas rápidas
            </p>
            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("");
                  setLowStockOnly(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                  statusFilter === "" && !lowStockOnly
                    ? "bg-slate-950 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Layers className="h-4 w-4" />
                  Todo el catálogo
                </span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    statusFilter === "" && !lowStockOnly
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {summary.totalProducts}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter("active");
                  setLowStockOnly(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                  statusFilter === "active" && !lowStockOnly
                    ? "bg-slate-950 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Activos
                </span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    statusFilter === "active" && !lowStockOnly
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {summary.activeProducts}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter("");
                  setLowStockOnly(true);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                  lowStockOnly
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <AlertTriangle className="h-4 w-4" />
                  Stock bajo (≤ 5)
                </span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    lowStockOnly
                      ? "bg-white/20 text-white"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {summary.lowStockCount}
                </span>
              </button>
            </nav>
          </div>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-xs font-bold text-white">
                {getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 text-white lg:hidden">
              <Boxes className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <span className="hidden sm:inline">StockFlow</span>
              <ChevronRight className="hidden h-3.5 w-3.5 sm:inline" />
              <span className="text-sm font-semibold text-slate-900">
                Gestión de Productos
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Nuevo producto
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 lg:hidden"
              aria-label="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-7 sm:px-8">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              Resumen de Inventario
            </h1>
            <p className="text-sm text-slate-500">
              Sesión activa como{" "}
              <span className="font-medium text-slate-700">{user.name}</span>.
              Crea, edita, filtra y controla las existencias de tus productos.
            </p>
          </div>

          {banner && (
            <div
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xs ${
                banner.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              <div className="flex items-center gap-2">
                {banner.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                )}
                <span>{banner.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="rounded-md p-1 text-slate-500 transition hover:bg-black/5"
                aria-label="Cerrar notificación"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Productos
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Package className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-950">
                {summary.totalProducts}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {summary.activeProducts} activos en catálogo
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Unidades en Stock
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                  <Boxes className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-950">
                {summary.totalUnits}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Existencias totales registradas
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Valor de Inventario
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <DollarSign className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-950">
                {formatCurrency(summary.inventoryValue)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Valorización precio × stock
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Alertas Stock Bajo
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <AlertTriangle className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-950">
                {summary.lowStockCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Productos con 5 o menos unidades
              </p>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 lg:max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nombre, SKU o descripción..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-8 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/5"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-slate-700"
                    aria-label="Limpiar búsqueda"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                  {[
                    { value: "", label: "Todos" },
                    { value: "active", label: "Activos" },
                    { value: "inactive", label: "Inactivos" },
                  ].map((tab) => (
                    <button
                      key={tab.label}
                      type="button"
                      onClick={() => setStatusFilter(tab.value)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        statusFilter === tab.value
                          ? "bg-white text-slate-950 shadow-2xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filtrar por categoría"
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-slate-900 focus:bg-white"
                >
                  <option value="">Todas las categorías</option>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Limpiar
                  </button>
                )}
              </div>
            </div>

            {loadingProducts ? (
              <div className="flex items-center justify-center gap-2.5 py-20 text-sm text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin text-slate-900" />
                Cargando catálogo de productos...
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <Package className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  No hay productos registrados
                </h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  {hasActiveFilters
                    ? "Ningún producto coincide con los filtros aplicados."
                    : "Comienza agregando tu primer producto para visualizar métricas y controlar existencias."}
                </p>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Restablecer filtros
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setModalOpen(true);
                    }}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
                  >
                    <Plus className="h-4 w-4" />
                    Agregar primer producto
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-3.5">SKU</th>
                        <th className="px-5 py-3.5">Producto</th>
                        <th className="px-5 py-3.5">Categoría</th>
                        <th className="px-5 py-3.5 text-right">Precio</th>
                        <th className="px-5 py-3.5">Disponibilidad</th>
                        <th className="px-5 py-3.5">Estado</th>
                        <th className="px-5 py-3.5 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visibleProducts.map((product) => {
                        const badgeClass =
                          CATEGORY_BADGES[product.category] ??
                          CATEGORY_BADGES.Otros;
                        const stockBarPercent = Math.min(
                          100,
                          Math.round((product.stock / 25) * 100),
                        );

                        return (
                          <tr
                            key={product.id}
                            className="group transition hover:bg-slate-50/80"
                          >
                            <td className="px-5 py-3.5">
                              <span className="inline-flex rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                                {product.sku}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-slate-950">
                                {product.name}
                              </p>
                              {product.description && (
                                <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-500">
                                  {product.description}
                                </p>
                              )}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${badgeClass}`}
                              >
                                {product.category}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-slate-950">
                              {formatCurrency(product.price)}
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className={`h-full rounded-full ${
                                      product.stock === 0
                                        ? "bg-red-500"
                                        : product.stock <= 5
                                          ? "bg-amber-500"
                                          : "bg-emerald-500"
                                    }`}
                                    style={{ width: `${stockBarPercent}%` }}
                                  />
                                </div>
                                <span
                                  className={`text-xs font-semibold tabular-nums ${
                                    product.stock === 0
                                      ? "text-red-600"
                                      : product.stock <= 5
                                        ? "text-amber-700"
                                        : "text-slate-700"
                                  }`}
                                >
                                  {product.stock} uds
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                  product.status === "active"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    product.status === "active"
                                      ? "bg-emerald-500"
                                      : "bg-slate-400"
                                  }`}
                                />
                                {product.status === "active"
                                  ? "Activo"
                                  : "Inactivo"}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingProduct(product);
                                    setModalOpen(true);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingProduct(product)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500">
                  <span>
                    Mostrando{" "}
                    <strong className="font-semibold text-slate-700">
                      {visibleProducts.length}
                    </strong>{" "}
                    {visibleProducts.length === 1 ? "producto" : "productos"}
                  </span>
                  {lowStockOnly && (
                    <span className="font-medium text-amber-700">
                      Filtro activo: stock bajo (≤ 5 unidades)
                    </span>
                  )}
                </div>
              </>
            )}
          </section>
        </main>
      </div>

      {modalOpen && (
        <ProductModal
          key={editingProduct ? `edit-${editingProduct.id}` : "new"}
          product={editingProduct}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
          onSubmit={handleSaveProduct}
        />
      )}

      <DeleteModal
        product={deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleDeleteProduct}
      />
    </div>
  );
}
