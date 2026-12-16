# Refactorización asistencia-backend + asistecia-frontend

## 1. Roles y registro estricto

### Backend
- `UserRole` ahora incluye: `SUPER_ADMIN`, `ADMIN`, `PROFESOR`, `ESTUDIANTE`.
- `POST /auth/register` **fuerza** rol `ESTUDIANTE` y rechaza inyección de roles privilegiados.
- `POST /users/staff` (`@Roles(SUPER_ADMIN)`): crea `ADMIN` o `PROFESOR`.
- `DELETE /users/:id` (`@Roles(SUPER_ADMIN)`): elimina solo ADMIN/PROFESOR; no permite auto-eliminación ni borrar SUPER_ADMIN.
- `src/seed.ts`: crea SUPER_ADMIN desde `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`, `SUPER_ADMIN_NOMBRE`.

### Frontend
- `RegisterPage.vue`: sin selector de rol; mensaje claro de registro exclusivo para estudiantes.
- `routes.ts` + `router/index.ts`: meta `roles` y guard que valida rol del usuario.
- `AdminAsignacionPage.vue`: pestañas **Cortes Académicos** y **Staff** visibles solo para `SUPER_ADMIN`.

## 2. Cortes académicos y riesgo de reprobación

### Backend – módulo `src/cortes`
- Entidad `Corte`: nombre, duracionMeses (2|3|4), fechaInicio, fechaFin, diasClaseSemana (default 5), porcentajeMaxInasistencia (default 25), activo.
- CRUD + `POST /cortes/:id/activar` (desactiva los demás).
- `Materia.corteId` y `AsistenciaSesion.corteId` vinculados.
- Cálculo:
  - Total clases = `round((fechaFin - fechaInicio) / 7 * diasSemanaMateria)`
  - % inasistencia = `(AUSENTES / Total) * 100`
  - Estados: `REGULAR` | `EN_PELIGRO` (≥75% del límite) | `REPROBADO_POR_INASISTENCIA` (≥ límite)
- Endpoint estudiante: `GET /materias/mi-resumen-asistencia`

### Frontend
- Banner de corte activo y tarjetas de estado en `MisAsistenciaPage.vue`.
- Formulario de cortes en panel admin.

## 3. Autoinscripción

- `GET /materias/disponibles`: materias del corte activo no inscritas (con profesor).
- `POST /materias/:id/inscribir`: si rol es ESTUDIANTE usa `req.user.userId` (ignora body).
- `DELETE /materias/:id/desinscribir`: solo si no hay asistencias registradas.
- Modal de inscripción conectado en `MisAsistenciaPage.vue`.

## 4. Horarios del profesor

- `POST /horarios` exclusivo de ADMIN/SUPER_ADMIN; DTO con `profesorId` + `materiaId`.
- Validación de cruces de horario (profesor y aula).
- `GET /horarios/mios` para PROFESOR, ordenado por día y horaInicio, con materia y aula.
- Pestaña «Mi Horario» en `MisMateriasPage.vue` consumiendo `/horarios/mios`.

## Variables de entorno seed

```
SUPER_ADMIN_EMAIL=superadmin@asistencia.local
SUPER_ADMIN_PASSWORD=SuperAdmin123!
SUPER_ADMIN_NOMBRE=Super Administrador
```

```bash
npx ts-node src/seed.ts
# o
npm run seed   # si está configurado
```
