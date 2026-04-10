import { createRouter, createWebHistory } from 'vue-router'
import BackendLayout from '@/components/BackendLayout.vue'
import AuthLayout from '@/components/AuthLayout.vue'
import FrontendLayout from '@/components/FrontendLayout.vue'

// 路由配置
const backendRoutes = [
  {
    path: '/back',
    redirect: '/back/dashboard',
    component: BackendLayout,
    children: [
      {
        path:'dashboard',
        component:()=>import('@/views/dashboard.vue'),
        meta:{
          title:'数据分析',
          icon:'PieChart'
        }
      },
      {
        path:'knowledge',
        component:()=>import('@/views/knowledge.vue'),
        meta:{
          title:'知识文章',
          icon:'ChatLineSquare'
        }
      },
      {
        path:'consultations',
        component:()=>import('@/views/consultations.vue'),
        meta:{
          title:'咨询记录',
          icon:'Message'
        }
      },
      {
        path:'emotional',
        component:()=>import('@/views/emotional.vue'),
        meta:{
          title:'情绪日志',
          icon:'User'
        }
      }
    ]
  },
  {
    path:'/auth',
    component: AuthLayout,
    children:[
      {
        path:'login',
        
        component: () =>import('@/views/login.vue'),
        meta:{
          title:'登录',
        }
      },
      {
        path:'register',
        
        component: () =>import('@/views/register.vue'),
        meta:{
          title:'注册',
        }
      }
    ]
  },
  {
    path:'/login',
    name:'Login',
    component: () =>import('@/components/login.vue'),
    meta:{
      title:'注册',
    }
  },
  {
    path:'/chat',
    name:'Chat',
    component: () =>import('@/components/chat.vue'),
    meta:{
      title:'注册',
    }
  }
]

const frontendRoutes = [
  {
    path: '/',
    component: FrontendLayout,
    children: [
      {
        path:'/',
        component: () => import('@/views/home.vue'),
      },
      {
        path:'consultation',
        component: () => import('@/views/consultation.vue'),
        meta:{
          title:'咨询记录',
        }
      },
      {
        path:'emotion-diary',
        component: () => import('@/views/emotionalDiary.vue'),
        meta:{
          title:'情绪日志',
        }
      },
      {
        path:'knowledge',
        component: () => import('@/views/frontendKnowledge.vue'),
        meta:{
          title:'知识文章',
        }
      },
      {
        path:'knowledge/article/:id',
        component: () => import('@/views/articleDetail.vue'),
        props: true
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes:[...backendRoutes, ...frontendRoutes]
})

// 路由前置守卫
router.beforeEach((to, from) => {
  const token = localStorage.getItem('token')
  if(token) {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'))
    // 如果是后台用户
    if (userInfo.userType === 2) {
      // 如果是访问后台页面,那么跳转到登录页  
      if (to.path.startsWith('/back')) {
        return true
      } else {
        return '/back/dashboard'
      }
    } else if (userInfo.userType === 1) {
      // 如果是访问前台页面,那么跳转到登录页  
      if (to.path.startsWith('/back') || to.path.startsWith('/auth')) {
        return '/'
      } else {
        return true
      }
    }
  } else {
    if (to.path.startsWith('/back')) {
      // 如果是访问后台页面,那么跳转到登录页  
      return '/auth/login'
    } else {
      return true
    }
  }
})

export default router
