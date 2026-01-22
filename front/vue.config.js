const path = require('path');
const UnpluginIcons = require('unplugin-icons/webpack');

module.exports = {
  configureWebpack: {
    plugins: [
      UnpluginIcons({
        compiler: 'vue3',
        autoInstall: true, // 自动安装图标库
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
  },
  devServer: {
    client: {
      overlay: false
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: { '^/api': '' },
      },
    },
  },
};
