# Plan de implementación: 000 Setup del proyecto

## Resumen
Configurar la estructura base del monorepo con dos proyectos independientes (`/backend` y `/frontend`) que puedan iniciarse y probarse por separado, y verificar la comunicación entre ambos mediante el endpoint `GET /api/health`.

## Restricciones y convenciones
- **Backend**: Node.js 20 + Express en JavaScript puro (CommonJS o ESM, sin TypeScript), puerto `3000`, rutas bajo `/api`.
- **Frontend**: Angular con standalone components, puerto `4200`, consumiendo `http://localhost:3000/api`.
- **Dependencias**: Solo utilizar las definidas en `docs/tech-stack.md` (`express` y `supertest` en backend; dependencias estándar generadas por Angular CLI en frontend). Para dev reload en backend se usará `node --watch` (nativo en Node.js 20) y para CORS se usará un middleware propio en Express, evitando agregar paquetes adicionales sin aprobación previa.
- **Idioma**: Código, nombres de archivos, símbolos y endpoints en inglés; documentación en español.
- **Fuera de alcance**: Base de datos, endpoints/vistas de tareas, estilos CSS avanzados.

## Diseño técnico

### 1. Backend (`/backend`)
- `backend/package.json`:
  - Scripts:
    - `"dev": "node --watch server.js"`
    - `"start": "node server.js"`
    - `"test": "node --test"`
  - Dependencias: `express` (`dependencies`), `supertest` (`devDependencies`).
- `backend/store.js`:
  - Módulo inicial en memoria (exporta estructura base vacía) para mantener alineación con `docs/architecture.md`, sin lógica de tareas todavía.
- `backend/app.js`:
  - Crea y exporta la aplicación Express (sin llamar a `app.listen` para poder probarla directamente con `supertest`).
  - Configura middleware CORS permitiendo peticiones desde `http://localhost:4200` (métodos `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` y cabecera `Content-Type`).
  - Expone `GET /api/health` respondiendo HTTP `200` con `{ "status": "ok" }`.
- `backend/server.js`:
  - Importa `app` desde `./app` e inicia el servidor escuchando en el puerto `3000` (configurable vía `process.env.PORT || 3000`).

### 2. Frontend (`/frontend`)
- Inicialización del proyecto Angular con standalone components (enrutamiento mínimo o sin rutas complejas, sin librería de estilos externa).
- Configuración de `HttpClient` en `app.config.ts` mediante `provideHttpClient()`.
- Servicio `HealthService` (`health.service.ts`):
  - Realiza petición `GET` a `http://localhost:3000/api/health` y expone la respuesta tipada `{ status: string }`.
- Componente raíz (`App` / `AppComponent`):
  - Muestra el título `"TodoLite"`.
  - Al inicializarse, consulta `HealthService` y muestra `"API: ok"` cuando la respuesta contiene `status: "ok"` (y un estado de respaldo simple si aún carga o falla).

## Pruebas

### Pruebas unitarias de backend (`cd backend && npm test`)
Ejecutadas con el runner nativo `node:test` y `supertest` sobre `backend/app.js` (sin levantar el puerto real):
1. `GET /api/health` responde con código `200`, `Content-Type` JSON y cuerpo `{ status: 'ok' }`.
2. Las respuestas de `/api/health` incluyen la cabecera `Access-Control-Allow-Origin` habilitada para `http://localhost:4200`.

### Pruebas unitarias de frontend (`cd frontend && ng test`)
Ejecutadas con el runner de Angular CLI usando `TestBed` y `provideHttpClientTesting()` (`HttpTestingController`):
1. El componente raíz se crea correctamente y renderiza el texto `"TodoLite"`.
2. Al responder `GET http://localhost:3000/api/health` con `{ status: 'ok' }`, el componente renderiza `"API: ok"`.
3. `HealthService` realiza la petición al endpoint `http://localhost:3000/api/health` y retorna el estado recibido.

### Verificación de integración local
1. Ejecutar `cd backend && npm run dev` y confirmar que `GET http://localhost:3000/api/health` responde `{ "status": "ok" }`.
2. Ejecutar `cd frontend && npm start`, abrir `http://localhost:4200` y confirmar que se muestran `"TodoLite"` y `"API: ok"`.
