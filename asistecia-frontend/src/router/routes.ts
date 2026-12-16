import { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    component: () => import('../pages/LoginPage.vue')
  },
  {
    path: '/register',
    component: () => import('../pages/RegisterPage.vue')
  },

  // Profesor
  {
    path: '/materias',
    component: () => import('../pages/MisMateriasPage.vue'),
    meta: { requiresAuth: true, roles: ['PROFESOR'] }
  },
  {
    path: '/profesor/asistencia',
    component: () => import('../pages/ProfesorAsistenciaPage.vue'),
    meta: { requiresAuth: true, roles: ['PROFESOR'] }
  },
  {
    path: '/profesor/asistencia/:id',
    component: () => import('../pages/ProfesorAsistenciaPage.vue'),
    meta: { requiresAuth: true, roles: ['PROFESOR'] }
  },
  {
    path: '/profesor/reportes',
    component: () => import('../pages/ReportesAcademicosPage.vue'),
    meta: { requiresAuth: true, roles: ['PROFESOR'] }
  },

  // Estudiante
  {
    path: '/estudiante/asistencia',
    component: () => import('../pages/MisAsistenciaPage.vue'),
    meta: { requiresAuth: true, roles: ['ESTUDIANTE'] }
  },

  // Administración (ADMIN y SUPER_ADMIN)
  {
    path: '/admin/asignaciones',
    component: () => import('../pages/AdminAsignacionPage.vue'),
    meta: { requiresAuth: true, roles: ['ADMIN', 'SUPER_ADMIN'] }
  },
  {
    path: '/admin/aulas-secciones',
    component: () => import('../pages/GestionAulasSeccionesPage.vue'),
    meta: { requiresAuth: true, roles: ['ADMIN', 'SUPER_ADMIN'] }
  },
  {
    path: '/admin/horarios',
    component: () => import('../pages/PlanificacionHorariosPage.vue'),
    meta: { requiresAuth: true, roles: ['ADMIN', 'SUPER_ADMIN'] }
  },
  {
    path: '/admin/dashboard',
    component: () => import('../pages/AdminAsignacionPage.vue'),
    meta: { requiresAuth: true, roles: ['ADMIN', 'SUPER_ADMIN'] }
  },

  {
    path: '/:catchAll(.*)*',
    component: () => import('../pages/ErrorNotFound.vue')
  }
];

export default routes;
