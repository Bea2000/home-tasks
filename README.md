# Home Tasks 🏠

Aplicación de gestión de tareas del hogar con sistema de puntos, métricas y resumen semanal por WhatsApp.

## Stack

- **Next.js 16** (App Router, TypeScript)
- **Supabase** (PostgreSQL)
- **Tailwind CSS v4** + shadcn/ui (Base UI)
- **CallMeBot** para WhatsApp gratuito
- **Vercel Cron** para resumen semanal automático
- **Recharts** para métricas

## Setup

### 1. Clonar y instalar

```bash
npm install
```

### 2. Variables de entorno

Copiá `.env.local` y completá con tus datos de Supabase:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
CRON_SECRET=genera-un-string-aleatorio-seguro
```

### 3. Aplicar la migración de base de datos

En el dashboard de Supabase, abrí el **SQL Editor** y ejecutá el contenido de:

```
supabase/migrations/001_initial.sql
```

### 4. Correr en desarrollo

```bash
npm run dev
```

---

## WhatsApp — Configuración por miembro

CallMeBot es gratuito y no requiere cuenta de negocio. Cada miembro hace esto **una sola vez**:

1. Guardar el contacto `+34 621 371 153` en el teléfono
2. Enviarle por WhatsApp: `I allow callmebot to send me messages`
3. Recibirán su API key en un mensaje de WhatsApp (puede tardar hasta 2 minutos)
4. Ingresar esa API key en el perfil del miembro en la app

El resumen semanal se envía automáticamente **todos los lunes a las 9 AM** vía Vercel Cron.
También se puede enviar manualmente desde la página de Miembros.

---

## Deploy en Vercel

1. Conectá el repo en [vercel.com](https://vercel.com)
2. Agregá las variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `CRON_SECRET`)
3. El cron job se configura automáticamente via `vercel.json`

---

## Estructura del proyecto

```
src/
  app/                    # Pages (App Router)
    api/                  # API routes
    tasks/                # Página de tareas
    members/              # Página de miembros
    history/              # Historial
    metrics/              # Métricas y analytics
  components/
    layout/               # BottomNav, PageHeader
    tasks/                # TaskCard, TaskForm
    members/              # MemberCard, MemberForm
    dashboard/            # WeekMonthSummary, QuickComplete
    history/              # CompletionItem
    metrics/              # PointsChart, TaskFrequencyList
    ui/                   # shadcn primitives
  lib/
    supabase/             # Clientes browser y server
    whatsapp.ts           # CallMeBot integration
    utils.ts              # Helpers de fecha y formato
  types/
    index.ts              # Member, Task, TaskCompletion, MetricsResult
supabase/
  migrations/
    001_initial.sql       # Schema inicial
```
