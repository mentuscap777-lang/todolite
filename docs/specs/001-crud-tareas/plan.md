# Plan de implementación: 001 CRUD de tareas

## Resumen
Implementar la gestión de tareas (crear, listar, marcar como hecha y borrar) conectando la API REST de Express con el almacén en memoria `/backend/store.js` y la interfaz standalone de Angular en `/frontend`.

## Restricciones y convenciones
- **Sin nuevas dependencias**: usar únicamente las dependencias ya instaladas (`express`, `cors`, `supertest`, `node:test` en backend; Angular `HttpClient` y `FormsModule` ya incluidos en frontend).
- **Persistencia**: en memoria dentro de `backend/store.js` mediante arreglo y objetos JavaScript; los datos se mantienen mientras el backend esté encendido y se pierden al reiniciarlo.
- **Idioma**: código, archivos, endpoints (`/api/tasks`), propiedades (`id`, `title`, `completed`) y clases CSS en inglés; textos visibles de UI según la spec (`"Agregar"`, `"Borrar"`) y documentación en español.
- **Fuera de alcance**: editar título, ordenar, filtrar, base de datos.

## Diseño técnico

### 1. Backend (`/backend`)
- Modelo en memoria (`Task`): `{ id: number, title: string, completed: boolean }`.
- `backend/store.js`:
  - Mantiene `tasks` (arreglo en memoria) y `nextId` (entero incremental iniciando en `1`).
  - Exporta funciones puras de acceso/mutación:
    - `getTasks()`: retorna copia de las tareas actuales.
    - `createTask(title)`: crea una tarea con `completed: false` y la agrega al arreglo.
    - `updateTaskCompleted(id, completed)`: actualiza `completed` si existe la tarea o retorna `null`.
    - `deleteTask(id)`: elimina la tarea si existe y retorna `true`, o `false` si no existe.
    - `resetStore()`: reinicia `tasks` y `nextId` para aislar las pruebas unitarias.
- `backend/app.js`:
  - Conserva `GET /api/health`.
  - `GET /api/tasks`: responde `200` con el arreglo de tareas.
  - `POST /api/tasks`: valida que `req.body?.title` sea string no vacío tras `trim()`; si está vacío o falta, responde `400` con `{ error: 'Title is required' }`; si es válido, crea la tarea y responde `201` con la tarea creada.
  - `PATCH /api/tasks/:id`: valida `id` entero positivo y `typeof req.body?.completed === 'boolean'` (`400` si es inválido, `404` si no existe); responde `200` con la tarea actualizada.
  - `DELETE /api/tasks/:id`: valida `id` entero positivo (`404` si no existe); elimina la tarea y responde `204`.

### 2. Frontend (`/frontend`)
- `frontend/src/app/models/task.model.ts`:
  - Interfaz `Task { id: number; title: string; completed: boolean }`.
- `frontend/src/app/services/task.service.ts`:
  - Consume `http://localhost:3000/api/tasks`:
    - `getTasks(): Observable<Task[]>` (`GET`)
    - `createTask(title: string): Observable<Task>` (`POST`)
    - `updateTaskCompleted(id: number, completed: boolean): Observable<Task>` (`PATCH`)
    - `deleteTask(id: number): Observable<void>` (`DELETE`)
- `frontend/src/app/app.ts`, `app.html`, `app.css`:
  - Mantiene el encabezado `"TodoLite"` y el indicador `"API: <status>"`.
  - Al inicializar (`ngOnInit`), carga las tareas existentes mediante `TaskService.getTasks()` para conservarlas al recargar la página.
  - Formulario con campo de texto (`FormsModule`) y botón `"Agregar"`:
    - Si el título está vacío o contiene solo espacios (`trim().length === 0`), no envía petición al backend y muestra un mensaje de validación.
    - Si es válido, llama a `createTask`, agrega la tarea recibida a la lista y limpia el campo.
  - Lista de tareas:
    - Cada elemento tiene un checkbox ligado a `task.completed` que invoca `updateTaskCompleted` y aplica la clase `.completed` (`text-decoration: line-through`).
    - Botón `"Borrar"` por tarea que invoca `deleteTask` y elimina la tarea de la lista al completarse.

## Pruebas

### Pruebas unitarias de backend (`npm --prefix backend test`)
1. `backend/store.test.js` (`node:test`):
   - Crear, listar, actualizar estado `completed`, borrar tareas y reiniciar almacén en memoria.
2. `backend/app.test.js` (`node:test` + `supertest`):
   - `GET /api/health` sigue respondiendo `200` `{ status: 'ok' }`.
   - `GET /api/tasks` lista tareas vacías inicialmente y luego las creadas.
   - `POST /api/tasks` crea una tarea (`201`) y recorta espacios alrededor del título.
   - `POST /api/tasks` rechaza título vacío o de solo espacios (`400`) sin crear tarea.
   - `PATCH /api/tasks/:id` marca/desmarca `completed` (`200`), valida tipo booleano (`400`) y devuelve `404` si no existe.
   - `DELETE /api/tasks/:id` elimina la tarea (`204`) y devuelve `404` si no existe.

### Pruebas unitarias de frontend (`ng test --watch=false`)
1. `frontend/src/app/services/task.service.spec.ts` (`HttpTestingController`):
   - Verifica las llamadas HTTP (`GET`, `POST`, `PATCH`, `DELETE`) contra `http://localhost:3000/api/tasks`.
2. `frontend/src/app/app.spec.ts` (`TestBed` + `HttpTestingController`):
   - Carga y muestra las tareas iniciales desde `GET /api/tasks`.
   - Al escribir un título y enviar/pulsar `"Agregar"`, llama `POST /api/tasks` y muestra la nueva tarea en la lista.
   - No llama `POST /api/tasks` cuando el título está vacío o solo tiene espacios, mostrando aviso de validación.
   - Al marcar el checkbox, llama `PATCH /api/tasks/:id` con `{ completed: true }` y aplica la clase `.completed` (tachado).
   - Al pulsar `"Borrar"`, llama `DELETE /api/tasks/:id` y elimina la tarea de la lista.

### Verificación integral
- Ejecutar pruebas completas de backend y frontend (`0` fallos).
- Levantar backend y frontend y comprobar en navegador el flujo completo (agregar, validar vacío, tachar, borrar y recargar página).
