import { createApp } from 'vue';  // Vue 3 使用 createApp
import App from './App.vue';
import axios from 'axios';
import { createRouter, createWebHistory } from 'vue-router';  // 使用 Vue Router
import ElementPlus from 'element-plus';  // 导入 ElementPlus
import 'element-plus/dist/index.css';  // 引入 ElementPlus 的 CSS
// import UnpluginIcons from 'unplugin-icons/vue';  // 修改为 unplugin-icons/vue
import { Icon } from '@iconify/vue';  // 引入 iconify 图标库
import '@mdi/font/css/materialdesignicons.css';

//登陆注册
import register from './components/Register.vue' ;

//教师端
import TeacherHome from './view/TeacherHome.vue';
import TeacherCourse from './view/TeacherCourse.vue';
import TeacherCourseDetails from './view/TeacherCourseDetails.vue';
import TAssigmentsDetail from './view/TAssigmentsDetail.vue';
import settings from './view/TeacherSetting.vue';
import TeacherGrading from './view/TeacherGrading.vue';
import TCheckGrade from './view/TCheckGrade.vue';
import TeacherCalendar from './view/TeacherCalendar.vue';
import TScoreDetail from './view/TScoreDetail.vue';


//学生端
import StudentHome from './view/StudentHome.vue';
import StudentSetting from './view/StudentSetting.vue';
import StudentCourse from './view/StudentCourse.vue';
import StudentCourseDetail from './view/StudentCourseDetails.vue';
import StudentAssigmentsDetail from './view/StudentAssigmentsDetail.vue';
import SCheckGrade from './view/SCheckGrade.vue';
import StudentCalendar from './view/StudentCalendar.vue';

//风险
import BehaviorLogger from './view/BehaviorLogger.vue';


const app = createApp(App);
app.component('Icon', Icon);  // 注册 Icon 组件

// 设置 Axios 默认 URL
axios.defaults.baseURL = 'http://localhost:3000';  // 后端 API 地址
app.config.globalProperties.$axios = axios;  // 全局配置 Axios
// app.use(UnpluginIcons);  // 使用 UnpluginIcons 插件

// 配置路由
const debounce = (fn, delay) => {
  let timer
   return (...args) => {
     if (timer) {
       clearTimeout(timer)
     }
     timer = setTimeout(() => {
       fn(...args)
     }, delay)
   }
}
  
const _ResizeObserver = window.ResizeObserver;
window.ResizeObserver = class ResizeObserver extends _ResizeObserver{
   constructor(callback) {
     callback = debounce(callback, 200);
     super(callback);
   }
}
const router = createRouter({
  history: createWebHistory(),  // 使用 HTML5 History 模式
  routes: [
    // 路由到 LoginPage
    {
      path: '/',
      name: 'Home',
      component: () => import('./components/LoginPage.vue')
    },
    //注册界面
    {
      path:'/register',
      name:'register',
      component:register,
    },
    //教师端
    //教师端首页路由TeacherHome
    {
        path: '/TeacherHome',
        name: 'TeacherHome',
        component: TeacherHome
    },
    //教师课程路由TeacherHome
    {
      path: '/TeacherCourse',
      name: 'TeacherCourse',
      component: TeacherCourse
    },
    //教师我的课程
    {
      path: '/TeacherCourseDetails/:courseId',
      name: 'TeacherCourseDetails',
      component: TeacherCourseDetails
    },

    //教师课程详情：包括批改作业、查看提交情况
    {
      path: '/TAssigmentsDetail/:id',
      name: 'TAssigmentsDetail',
      component: TAssigmentsDetail
    },

    //教师设置
    {
      path: '/settings',
      name: 'settings',
      component: settings
    },
    //教师评分
    {
      path: '/TeacherGrading',
      name: 'TeacherGrading',
      component: TeacherGrading
    },
    {
      path: '/TCheckGrade',
      name: 'TCheckGrade',
      component: TCheckGrade
    },
    {
      path: '/TeacherCalendar',
      name: 'TeacherCalendar',
      component: TeacherCalendar
    },
    {
      path: '/TScoreDetail',
      name: 'TScoreDetail',
      component: TScoreDetail
    },

    //学生端
    //学生端设置
    {
      path: '/StudentSetting',
      name: 'StudentSetting',
      component: StudentSetting
    },
    //学生端主页
    {
      path:'/StudentHome',
      name:'StudentHome',
      component:StudentHome
    },
    //学生端课程
    {
      path:'/StudentCourse',
      name:'StudentCourse',
      component:StudentCourse
    },
    //学生端课程详情
    {
      path:'/StudentCourseDetail/:courseId',
      name:'StudentCourseDetail',
      component:StudentCourseDetail
    },
    {
      path:'/StudentAssigmentsDetail/:id',
      name:'StudentAssigmentsDetail',
      component:StudentAssigmentsDetail
    },
    {
      path: '/SCheckGrade',
      name: 'SCheckGrade',
      component: SCheckGrade
    },
    {
      path: '/StudentCalendar',
      name: 'StudentCalendar',
      component: StudentCalendar
    },

    //风险
     {
      path: '/BehaviorLogger',
      name: 'BehaviorLogger',
      component: BehaviorLogger
    },

  ]
});

app.use(router);  // 使用 Vue Router
app.use(ElementPlus);  // 使用 ElementPlus 插件

app.mount('#app');  // 挂载 Vue 应用
