"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  DollarSign,
  Loader2,
  LogOut,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  User as UserIcon,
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

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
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
        text: `Producto "${formData.name}" creado correctamente.`,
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
        text: "Producto eliminado correctamente.",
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
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-600">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Verificando sesión...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900">
                StockFlow
              </span>
              <span className="ml-2 hidden rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 sm:inline-block">
                Dashboard de Productos
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 sm:flex">
              <UserIcon className="h-4 w-4 text-indigo-600" />
              <div className="text-left">
                <p className="text-xs font-semibold text-slate-800 leading-none">
                  {user.name}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 leading-none">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <LogOut className="h-4 w-4" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Gestión de Productos
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Administra tu inventario: crea, consulta, actualiza y elimina
              productos.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Nuevo producto
          </button>
        </div>

        {banner && (
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              banner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              )}
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-xs font-semibold underline opacity-80 hover:opacity-100"
            >
              Ocultar
            </button>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Productos
              </span>
              <Package className="h-5 w-5 text-indigo-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {summary.totalProducts}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {summary.activeProducts} activos en catálogo
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Unidades en Stock
              </span>
              <Boxes className="h-5 w-5 text-sky-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {summary.totalUnits}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Existencias totales registradas
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Valor de Inventario
              </span>
              <DollarSign className="h-5 w-5 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCurrency(summary.inventoryValue)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Suma de precio × stock
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Stock Bajo (≤ 5)
              </span>
              <AlertTriangle className="h-5 w-5 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {summary.lowStockCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Productos que requieren reposición
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre, SKU o descripción..."
                className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filtrar por categoría"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500"
              >
                <option value="">Todas las categorías</option>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filtrar por estado"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500"
              >
                <option value="">Todos los estados</option>
                <option value="active">Activos</option>
                <option value="inactive">Inactivos</option>
              </select>
            </div>
          </div>

          {loadingProducts ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
              Cargando productos...
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Package className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                No hay productos para mostrar
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {search || categoryFilter || statusFilter
                  ? "No se encontraron resultados con los filtros actuales."
                  : "Comienza agregando tu primer producto al inventario."}
              </p>
              {!search && !categoryFilter && !statusFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setModalOpen(true);
                  }}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                  <Plus className="h-4 w-4" />
                  Agregar primer producto
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">SKU</th>
                    <th className="px-4 py-3.5">Producto</th>
                    <th className="px-4 py-3.5">Categoría</th>
                    <th className="px-4 py-3.5 text-right">Precio</th>
                    <th className="px-4 py-3.5 text-right">Stock</th>
                    <th className="px-4 py-3.5">Estado</th>
                    <th className="px-4 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-600">
                        {product.sku}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {product.name}
                        </p>
                        {product.description && (
                          <p className="line-clamp-1 text-xs text-slate-500">
                            {product.description}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-slate-900">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`inline-flex rounded-lg px-2 py-0.5 text-xs font-semibold ${
                            product.stock <= 5
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {product.stock} uds
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            product.status === "active"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {product.status === "active" ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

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
