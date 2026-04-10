import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
import router from './router'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { createPinia } from 'pinia'
import VueLazyload from 'vue-lazyload'
import axios from 'axios'

const app = createApp(App)
const pinia = createPinia()

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

/* 设置cookie,session跨域配置 */
axios.defaults.withCredentials = true
/* 设置post请求体,请求格式为json*/
axios.defaults.headers.post['Content-Type'] = 'application/json'

// 图片懒加载配置
app.use(VueLazyload, {
  loading: 'https://cdn.jsdelivr.net/npm/loading-animations@1.0.0/loading/loading-spin-pink.gif',
  error: new URL('@/assets/images/error.png', import.meta.url).href,
})

app.config.globalProperties.$http = axios
app.use(ElementPlus)
app.use(router)
app.use(pinia)
app.mount('#app')

