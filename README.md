# CosteApp

CosteApp lee listas de precios en Excel, CSV o PDF y calcula automáticamente el costo, la ganancia y el margen por producto y por lista.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4
- PostgreSQL + Prisma 7 (driver adapter `@prisma/adapter-pg`)
- Autenticación propia con sesión firmada (JWT en cookie httpOnly) y contraseñas con bcrypt
- Parseo de archivos: `papaparse` (CSV), `exceljs` (XLSX), `pdf-parse` (PDF)

## Desarrollo local

```bash
npm install
npx prisma migrate dev
npm run dev
```

Variables de entorno requeridas (ver `.env`):

- `DATABASE_URL`: conexión a PostgreSQL
- `SESSION_SECRET`: clave para firmar las cookies de sesión (mínimo 16 caracteres, usar un valor largo y aleatorio en producción)

## Formatos soportados (v1)

- Excel (`.xlsx`) y CSV: lectura por columnas con encabezados (Producto, Costo, Precio, Cantidad).
- PDF: primero intenta extraer una tabla con bordes; si no encuentra ninguna, usa una heurística de texto línea por línea (menos precisa, se marca como advertencia en el resultado).
- Word (`.doc`/`.docx`) y PDF escaneado/imagen (OCR) quedan para una próxima versión.
