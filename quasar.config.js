import { defineConfig } from '#q-app'

export default defineConfig(() => ({
  extras: ['roboto-font', 'material-icons'],

  build: {
    vueRouterMode: 'hash',
  },

  devServer: {
    open: true,
  },

  framework: {
    config: {},
    lang: 'ru',
    plugins: ['Notify', 'Dialog'],
  },
}))
