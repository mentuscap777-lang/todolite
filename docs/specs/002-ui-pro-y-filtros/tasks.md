# Tareas: 002 Interfaz Pro, Filtros y Edición de Tareas

> Nota: Realizar una tarea a la vez, ejecutar sus pruebas correspondientes y marcarla con `[x]` únicamente cuando las pruebas pasen.

- [x] **Task 1: Ampliar backend (`store.js` y `app.js`) para edición de título y limpieza de completadas**
  - Actualizar `backend/store.js` con `updateTask(id, updates)` (manteniendo `updateTaskCompleted`) y `clearCompletedTasks()`.
  - Actualizar `backend/app.js` para soportar `{ title }` en `PATCH /api/tasks/:id` (con validación de título no vacío) y el endpoint `DELETE /api/tasks/completed`.
  - Ampliar `backend/store.test.js` y `backend/app.test.js` cubriendo edición de título, validación de título vacío en edición, limpieza de completadas y todas las pruebas anteriores.
  - Ejecutar `npm --prefix backend test` y verificar que todas las pruebas pasen.

- [x] **Task 2: Ampliar `TaskService` en frontend para editar título y limpiar completadas**
  - Agregar `updateTaskTitle(id, title)` y `clearCompletedTasks()` en `frontend/src/app/services/task.service.ts`.
  - Agregar pruebas unitarias en `frontend/src/app/services/task.service.spec.ts` usando `HttpTestingController`.
  - Ejecutar `ng test --watch=false` en `frontend/` y verificar que todas las pruebas pasen.

- [x] **Task 3: Implementar diseño Pro SaaS, modo claro/oscuro, filtros, contador, edición inline y limpiar completadas en `App`**
  - Actualizar `frontend/src/styles.css`, `frontend/src/app/app.ts`, `frontend/src/app/app.html` y `frontend/src/app/app.css` con diseño tipo tarjeta SaaS responsivo, sombras, bordes redondeados, íconos SVG, selector claro/oscuro, 3 filtros (`Todas`, `Pendientes`, `Completadas`), contador dinámico de pendientes, edición inline (doble clic o botón, guardar con Enter/botón, validar vacío), botón `"Limpiar completadas"` y alertas visuales.
  - Actualizar `frontend/src/app/app.spec.ts` cubriendo todas las pruebas anteriores más filtros, contador, edición (exitosa y vacía), limpiar completadas y selector de tema.
  - Ejecutar `ng test --watch=false` en `frontend/` y verificar que todas las pruebas pasen.

- [x] **Task 4: Verificación integral de Spec 002 en pruebas y navegador**
  - Ejecutar `npm --prefix backend test` y `ng test --watch=false` en `frontend/` comprobando 100% de pruebas pasando.
  - Levantar backend y frontend y comprobar en `http://localhost:4200/` todos los criterios de aceptación de `docs/specs/002-ui-pro-y-filtros/spec.md` (diseño, modo claro/oscuro, filtros, contador, edición con persistencia tras recargar, limpiar completadas y alertas de validación).
