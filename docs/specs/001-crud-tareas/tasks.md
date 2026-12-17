# Tareas: 001 CRUD de tareas

> Nota: Realizar una tarea a la vez, ejecutar sus pruebas correspondientes y marcarla con `[x]` únicamente cuando las pruebas pasen.

- [x] **Task 1: Implementar almacén en memoria y endpoints `/api/tasks` en backend**
  - Actualizar `backend/store.js` con el arreglo de tareas en memoria y funciones `getTasks`, `createTask`, `updateTaskCompleted`, `deleteTask` y `resetStore`.
  - Actualizar `backend/app.js` con `GET /api/tasks`, `POST /api/tasks` (rechazando título vacío con `400`), `PATCH /api/tasks/:id` y `DELETE /api/tasks/:id`.
  - Crear `backend/store.test.js` y ampliar `backend/app.test.js` cubriendo crear, listar, completar, borrar, título vacío y `404`.
  - Ejecutar `npm --prefix backend test` y verificar que todas las pruebas pasen.

- [x] **Task 2: Crear modelo `Task` y servicio `TaskService` en frontend**
  - Crear `frontend/src/app/models/task.model.ts` y `frontend/src/app/services/task.service.ts`.
  - Crear `frontend/src/app/services/task.service.spec.ts` probando `getTasks`, `createTask`, `updateTaskCompleted` y `deleteTask` con `HttpTestingController`.
  - Ejecutar `ng test --watch=false` en `frontend/` y verificar que todas las pruebas pasen.

- [x] **Task 3: Implementar vista y lógica CRUD de tareas en el componente `App`**
  - Actualizar `frontend/src/app/app.ts`, `frontend/src/app/app.html` y `frontend/src/app/app.css` para listar tareas al iniciar, agregar tareas con botón `"Agregar"`, impedir títulos vacíos, marcar como hecha con checkbox (`.completed` tachado) y eliminar con `"Borrar"`.
  - Actualizar `frontend/src/app/app.spec.ts` con pruebas unitarias para listar, crear, título vacío, completar y borrar.
  - Ejecutar `ng test --watch=false` en `frontend/` y verificar que todas las pruebas pasen.

- [x] **Task 4: Verificación integral de pruebas y criterios de aceptación en navegador**
  - Ejecutar `npm --prefix backend test` y `ng test --watch=false` en `frontend/` comprobando que el 100% de las pruebas pasan.
  - Levantar backend y frontend y comprobar en `http://localhost:4200/` todos los criterios de aceptación de `docs/specs/001-crud-tareas/spec.md`, incluyendo la persistencia tras recargar la página.
