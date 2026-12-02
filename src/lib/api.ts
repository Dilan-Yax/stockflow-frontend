import type {
  AuthResponse,
  Product,
  ProductFormData,
  ProductsListResponse,
  User,
} from "@/types";

const CONFIGURED_API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

function getApiBaseUrl(): string {
  if (typeof window === "undefined") return CONFIGURED_API_URL;
  try {
    const url = new URL(CONFIGURED_API_URL);
    if (
      url.hostname === "localhost" &&
      window.location.hostname &&
      window.location.hostname !== "localhost"
    ) {
      url.hostname = window.location.hostname;
      return url.toString().replace(/\/$/, "");
    }
  } catch {
    return CONFIGURED_API_URL;
  }
  return CONFIGURED_API_URL;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const contentType = response.headers.get("content-type") ?? "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const rawMessage = data?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(". ")
      : rawMessage || "Ocurrió un error al comunicarse con el servidor";
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const authApi = {
  register(payload: { name: string; email: string; password: string }) {
    return apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  profile(token: string) {
    return apiRequest<{ user: User }>("/auth/profile", {
      method: "GET",
      token,
    });
  },
};

export const productsApi = {
  list(
    token: string,
    filters?: { search?: string; category?: string; status?: string },
  ) {
    const params = new URLSearchParams();
    if (filters?.search?.trim()) params.set("search", filters.search.trim());
    if (filters?.category) params.set("category", filters.category);
    if (filters?.status) params.set("status", filters.status);

    const qs = params.toString();
    return apiRequest<ProductsListResponse>(
      `/products${qs ? `?${qs}` : ""}`,
      {
        method: "GET",
        token,
      },
    );
  },

  create(token: string, payload: ProductFormData) {
    return apiRequest<Product>("/products", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    });
  },

  update(token: string, id: number, payload: Partial<ProductFormData>) {
    return apiRequest<Product>(`/products/${id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    });
  },

  remove(token: string, id: number) {
    return apiRequest<{ deleted: true; id: number }>(`/products/${id}`, {
      method: "DELETE",
      token,
    });
  },
};
