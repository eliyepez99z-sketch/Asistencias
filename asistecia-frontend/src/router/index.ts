import { defineRouter } from "#q-app";
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory
} from "vue-router";

import routes from "./routes";

export default defineRouter((/* { store, ssrContext } */) => {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === "history"
      ? createWebHistory
      : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE)
  });

  Router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token');
    const userRaw = localStorage.getItem('user');
    let user: { rol?: string } | null = null;
    try {
      user = userRaw ? JSON.parse(userRaw) : null;
    } catch {
      user = null;
    }

    if (to.matched.some(record => record.meta.requiresAuth)) {
      if (!token) {
        next({ path: '/login' });
        return;
      }

      const allowedRoles = to.meta.roles as string[] | undefined;
      if (allowedRoles && allowedRoles.length > 0) {
        if (!user?.rol || !allowedRoles.includes(user.rol)) {
          // Redirigir según rol
          if (user?.rol === 'ESTUDIANTE') next({ path: '/estudiante/asistencia' });
          else if (user?.rol === 'PROFESOR') next({ path: '/materias' });
          else if (user?.rol === 'ADMIN' || user?.rol === 'SUPER_ADMIN') next({ path: '/admin/asignaciones' });
          else next({ path: '/login' });
          return;
        }
      }
      next();
    } else {
      next();
    }
  });

  return Router;
});
