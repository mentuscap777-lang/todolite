# Plan de implementación: 002 Interfaz Pro, Filtros y Edición de Tareas

## Resumen
Ampliar la API REST de TodoLite para soportar la edición de títulos en `PATCH /api/tasks/:id` y la limpieza masiva de tareas completadas en `DELETE /api/tasks/completed`, junto con una renovación completa de la interfaz en Angular (diseño tipo tarjeta SaaS, modo claro/oscuro, íconos SVG, filtros por estado, contador dinámico de pendientes, edición inline y alertas de validación).

## Restricciones y convenciones
- **Sin nuevas dependencias**: no se agregan librerías externas de íconos ni frameworks CSS; se usarán variables CSS nativas, CSS moderno y SVGs inline.
- **Compatibilidad del modelo**: el campo de completado se mantiene como `completed: boolean` en el contrato API y frontend (equivalente funcional al `done: true` descrito en la spec) para preservar compatibilidad con `001-crud-tareas`.
- **Idioma**: código, archivos, clases CSS, señales y métodos en inglés; textos visibles de UI y documentación en español.

## Diseño técnico

### 1. Backend (`/backend`)
- `backend/store.js`:
  - Agregar `updateTask(id, updates)` para actualizar `title` y/o `completed` según los campos enviados en `updates`, manteniendo `updateTaskCompleted(id, completed)` delegando a `updateTask` para compatibilidad.
  - Agregar `clearCompletedTasks()` que elimine todas las tareas con `completed === true` y retorne la cantidad eliminada.
- `backend/app.js`:
  - Ampliar `PATCH /api/tasks/:id`:
    - Acepta `{ title?, completed? }` (debe incluir al menos uno; de lo contrario `400`).
    - Si viene `title`, valida que sea `string` no vacío tras `trim()` (`400` si es inválido) y guarda el título recortado.
    - Si viene `completed`, valida que sea `boolean` (`400` si es inválido).
    - Responde `200` con la tarea actualizada o `404` si no existe el `id`.
  - Agregar `DELETE /api/tasks/completed` (registrado antes de `DELETE /api/tasks/:id`):
    - Llama a `store.clearCompletedTasks()` y responde `204`.

### 2. Frontend (`/frontend`)
- `frontend/src/app/services/task.service.ts`:
  - Agregar `updateTaskTitle(id: number, title: string): Observable<Task>` (`PATCH /api/tasks/:id` con `{ title }`).
  - Agregar `clearCompletedTasks(): Observable<void>` (`DELETE /api/tasks/completed`).
- `frontend/src/app/app.ts`, `app.html`, `app.css` y `frontend/src/styles.css`:
  - **Diseño SaaS y tema claro/oscuro**:
    - Variables CSS para tema claro y oscuro (`[data-theme="dark"]` / `.theme-dark`), tarjetas con sombra suave, bordes redondeados, diseño responsivo e íconos SVG inline (logo, sol/luna, editar, guardar, cancelar, eliminar, alerta).
    - Signal `isDarkMode` con botón selector de modo claro/oscuro en el header (con persistencia opcional segura en `localStorage`).
  - **Filtros y contador**:
    - Signal `filter` (`'all' | 'pending' | 'completed'`) con 3 botones/pestañas: `"Todas"`, `"Pendientes"`, `"Completadas"`.
    - Señales `computed`: `filteredTasks`, `pendingCount`, `completedCount`.
    - Contador dinámico visible en pantalla (ej. `"X pendientes"`).
  - **Edición inline**:
    - Señales `editingTaskId` y `editingTitle`.
    - Activación mediante doble clic sobre el título de la tarea o clic en el botón `"Editar"`.
    - Input editable que guarda al pulsar `Enter` o botón `"Guardar"` y cancela con `Escape` o `"Cancelar"`.
    - Validación: si el título editado está vacío/espacios, no envía `PATCH` y muestra alerta visual (`role="alert"`).
  - **Limpiar completadas**:
    - Botón `"Limpiar completadas"` deshabilitado cuando `completedCount() === 0`; al pulsarlo invoca `clearCompletedTasks()` y filtra localmente las completadas.
  - **Alertas visuales**:
    - Banner de alerta claro (`role="alert"`, clase `.validation-error`) tanto al agregar como al editar con texto vacío.

## Pruebas

### Pruebas unitarias de backend (`npm --prefix backend test`)
1. `backend/store.test.js`:
   - `updateTask` actualiza solo `title`, solo `completed` o ambos, y devuelve `null` si no existe.
   - `clearCompletedTasks` elimina únicamente las tareas con `completed: true`.
2. `backend/app.test.js`:
   - `PATCH /api/tasks/:id` actualiza `title` (`200`), recorta espacios, rechaza `title` vacío/espacios (`400`), rechaza payload vacío (`400`) y devuelve `404` si no existe.
   - `DELETE /api/tasks/completed` elimina todas las tareas completadas (`204`) manteniendo las pendientes.
   - Todas las pruebas existentes de `/api/health` y CRUD siguen pasando.

### Pruebas unitarias de frontend (`ng test --watch=false`)
1. `frontend/src/app/services/task.service.spec.ts`:
   - Pruebas para `updateTaskTitle` (`PATCH /api/tasks/:id`) y `clearCompletedTasks` (`DELETE /api/tasks/completed`), además de las 4 existentes.
2. `frontend/src/app/app.spec.ts`:
   - Pruebas existentes (título, API status, listar, crear, validar vacío al agregar, completar, borrar).
   - Filtrar por `"Todas"`, `"Pendientes"` y `"Completadas"`.
   - Contador dinámico de tareas pendientes al agregar, completar y borrar.
   - Editar título (activando edición con botón o doble clic, guardando vía `PATCH /api/tasks/:id`, y bloqueando edición con título vacío mostrando alerta visual).
   - Botón `"Limpiar completadas"` deshabilitado sin completadas y eliminando completadas vía `DELETE /api/tasks/completed` cuando existen.
   - Alternar modo claro/oscuro desde el botón selector.

### Verificación integral
- Ejecutar todas las pruebas unitarias de backend y frontend (`100%` pasando).
- Levantar backend y frontend y comprobar en navegador el flujo completo de Spec 002.
