const { defineConfig } = require("@vue/cli-service");

const path = require("path");

module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    port: 8080,
    proxy: {
      "/api": {
        target: "http://localhost/dashboard-welding/backend",
        changeOrigin: true,
        pathRewrite: {
          "^/api": "/api",
        },
      },
    },
  },
  css: {
    loaderOptions: {
      sass: {
        additionalData: `@import "@/assets/css/main.css";`,
      },
    },
  },
  configureWebpack: {
    devtool: "source-map",
  },
});

module.exports = {
  configureWebpack: {
    resolve: {
      alias: {
        vue$: path.resolve(
          __dirname,
          "node_modules/vue/dist/vue.esm.js"
        ),
      },
    },
  },
};
