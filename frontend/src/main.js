import Vue from "vue";
import App from "./App.vue";
import router from "./router/index.js";
import store from "./stores";
import "./assets/main.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap";
import "./utils/notifications";

// Vue.config.productionTip = false

// // Global filters
// Vue.filter('formatNumber', function(value) {
//   if (!value) return '0'
//   return new Intl.NumberFormat('id-ID').format(value)
// })

// Vue.filter('formatDate', function(value) {
//   if (!value) return '-'
//   return new Date(value).toLocaleDateString('id-ID', {
//     weekday: 'short',
//     year: 'numeric',
//     month: 'short',
//     day: 'numeric'
//   })
// })

// Vue.filter('formatPercentage', function(value) {
//   if (!value && value !== 0) return '0%'
//   return `${parseFloat(value).toFixed(1)}%`
// })

// new Vue({
//   routes,
//   store,
//   render: h => h(App)
// }).$mount('#app')

Vue.config.productionTip = false;

// Global filters
Vue.filter("formatNumber", function (value) {
  if (!value && value !== 0) return "0";
  return new Intl.NumberFormat("id-ID").format(value);
});

Vue.filter("formatDate", function (value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
});

Vue.filter("formatPercentage", function (value) {
  if (!value && value !== 0) return "0%";
  return `${parseFloat(value).toFixed(1)}%`;
});

// Global helpers
Vue.prototype.$helpers = {
  formatNumber: (num) => {
    if (!num && num !== 0) return "0";
    return new Intl.NumberFormat("id-ID").format(num);
  },
  formatDate: (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("id-ID");
  },
  formatPercentage: (num) => {
    if (!num && num !== 0) return "0%";
    return `${parseFloat(num).toFixed(1)}%`;
  },
  exportToCSV: (_data, _filename) => {
    // Implementation from helpers.js
  },
};

new Vue({
  router,
  store,
  render: (h) => h(App),
}).$mount("#app");
