# 002 Interfaz Pro, Filtros y Edición de Tareas

## Objetivo
Mejorar la experiencia visual e interactiva de TodoLite con diseño moderno, filtros por estado, edición de tareas y limpieza rápida.

## Historias
- Como usuario, quiero ver una interfaz moderna, limpia y responsiva con soporte para modo claro y modo oscuro.
- Como usuario, quiero filtrar mis tareas por: Todas, Pendientes y Completadas.
- Como usuario, quiero ver un contador de cuántas tareas me faltan por completar.
- Como usuario, quiero editar el título de una tarea existente haciendo doble clic o pulsando un botón de editar.
- Como usuario, quiero eliminar todas las tareas completadas con un solo botón ("Limpiar completadas").
- Como usuario, quiero recibir una alerta visual clara si intento guardar una tarea vacía.

## Criterios de aceptación
- [x] La interfaz tiene diseño moderno tipo tarjeta SaaS, responsiva, con sombras, bordes redondeados, íconos y selector de modo claro/oscuro.
- [x] Existen 3 botones/pestañas de filtro (Todas, Pendientes, Completadas) que filtran la lista en tiempo real.
- [x] Se muestra un contador dinámico con el número de tareas pendientes.
- [x] Se puede editar el título de una tarea (guardando con Enter o botón) y el cambio persiste al recargar la página (vía PATCH /api/tasks/:id).
- [x] El botón "Limpiar completadas" elimina todas las tareas con done: true y desaparece o se deshabilita si no hay completadas.
- [x] Si se intenta agregar o editar con texto vacío, se muestra un mensaje de validación visual en pantalla.
- [x] Todas las pruebas unitarias anteriores y las nuevas (edición en backend/frontend y filtros) pasan al 100%.

## Fuera de alcance
Base de datos externa, autenticación de usuarios, fechas límite o arrastrar y soltar (drag & drop).
