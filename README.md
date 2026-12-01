# StockFlow Frontend (Next.js App Router)

Interfaz web en **Next.js** (React + TypeScript + Tailwind CSS) conectada al backend de **NestJS** para autenticación JWT, dashboard protegido y módulo CRUD de **Productos**.

## Requisitos

- Node.js `>= 20`
- Backend NestJS ejecutándose (por defecto en `http://localhost:3001/api`)

## Configuración

1. Instala dependencias:

```bash
npm install
```

2. Crea el archivo `.env.local` a partir de `.env.example`:

```bash
cp .env.example .env.local
```

Variables disponibles:

- `NEXT_PUBLIC_API_URL` (por defecto `http://localhost:3001/api`)

## Ejecución

```bash
# Desarrollo
npm run dev

# Producción
npm run build
npm run start
```

## Vistas implementadas

- `/` — Página de inicio con acceso rápido a registro, login o dashboard
- `/register` — Registro de nuevos usuarios
- `/login` — Inicio de sesión con JWT
- `/dashboard` — Panel protegido tras iniciar sesión con tarjetas de resumen y CRUD completo de productos (crear, buscar/filtrar, editar y eliminar)

## Verificación

```bash
npm run lint
npm run build
```
