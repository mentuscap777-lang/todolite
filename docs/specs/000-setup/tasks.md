# Tareas: 000 Setup del proyecto

> Nota: Realizar una tarea a la vez, implementar sus pruebas correspondientes y marcarla con `[x]` únicamente cuando las pruebas pasen. Confirmar antes de instalar nuevas dependencias.

- [x] **Task 1: Inicializar el proyecto backend y el endpoint `/api/health`**
  - Crear `backend/package.json` con los scripts `dev` (`node --watch server.js`), `start` y `test` (`node --test`), e instalar `express` y `supertest` (previa confirmación de dependencias).
  - Crear `backend/store.js` (esqueleto inicial en memoria), `backend/app.js` (Express, middleware CORS para `http://localhost:4200` y ruta `GET /api/health` -> `{ status: 'ok' }`) y `backend/server.js` (puerto `3000`).
  - Escribir pruebas unitarias en `backend/app.test.js` con `node:test` y `supertest` validando el status `200`, el JSON `{ status: 'ok' }` y la cabecera CORS.
  - Ejecutar `cd backend && npm test` y verificar que todas las pruebas pasen.

- [x] **Task 2: Inicializar el proyecto frontend Angular (standalone)**
  - Generar la aplicación Angular en `/frontend` con standalone components y soporte para `provideHttpClient()`.
  - Ajustar la plantilla del componente raíz para mostrar `"TodoLite"` y validar que `cd frontend && ng test` ejecute y pase la prueba inicial del componente raíz.

- [x] **Task 3: Conectar el frontend con `GET /api/health`**
  - Crear `HealthService` en `/frontend` para consultar `http://localhost:3000/api/health`.
  - Actualizar el componente raíz para invocar `HealthService` y mostrar `"API: ok"` al recibir `{ status: 'ok' }`.
  - Añadir/actualizar pruebas unitarias en frontend con `HttpTestingController` verificando la llamada a `http://localhost:3000/api/health`, el texto `"TodoLite"` y el texto `"API: ok"`.
  - Ejecutar `cd frontend && ng test` y verificar que todas las pruebas pasen.

- [x] **Task 4: Verificación integral de arranque y criterios de aceptación**
  - Ejecutar `cd backend && npm test` y `cd frontend && ng test` comprobando que ambos pasan.
  - Levantar backend (`cd backend && npm run dev`) y frontend (`cd frontend && npm start`) y verificar en `http://localhost:4200` que se muestran `"TodoLite"` y `"API: ok"` leyendo `http://localhost:3000/api/health`.
  - Revisar todos los criterios de aceptación de `docs/specs/000-setup/spec.md`.
