import Vue from "vue";
import VueRouter from "vue-router";

Vue.use(VueRouter);

const routes = [
  {
    path: "/",
    redirect: "/dashboard",
  },
  {
    path: "/dashboard",
    name: "dashboard",
    component: () => import("@/views/Dashboard.vue"),
    meta: { title: "Dashboard" },
  },
  {
    path: "/input-data",
    name: "input-data",
    component: () => import("@/views/InputData.vue"),
    meta: { title: "Input Data Produksi" },
  },
  {
    path: "/reports",
    name: "reports",
    component: () => import("@/views/Reports.vue"),
    meta: { title: "Laporan Produksi" },
  },
  {
    path: "/trends",
    name: "trends",
    component: () => import("@/views/Trends.vue"),
    meta: { title: "Analisis Trend" },
  },
  {
    path: "/parts",
    name: "parts",
    component: () => import("@/views/Parts.vue"),
    meta: { title: "Master Part Number" },
  },
];

const router = new VueRouter({
  mode: "history",
  base: "/",
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { x: 0, y: 0 };
    }
  },
});

// Update page title based on route meta
router.beforeEach((to, from, next) => {
  document.title = to.meta.title
    ? `${to.meta.title} - PT Mekar Armada Jaya`
    : "Dashboard Welding - PT Mekar Armada Jaya";
  next();
});

export default router;
