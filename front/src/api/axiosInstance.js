// src/api/axiosInstance.js

import axios from 'axios';

// 创建一个 axios 实例
const axiosInstance = axios.create({
  baseURL: 'http://localhost:3000/api', // 后端的基础 URL
});

// 添加请求拦截器，自动将 token 加入请求头
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');  // 从 localStorage 获取 token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;  // 将 token 加入到请求头中
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器，处理 token 过期或无效的情况
axiosInstance.interceptors.response.use(
  (response) => response,  // 正常响应直接返回
  (error) => {
    if (error.response && error.response.status === 401) {
      // 如果响应状态是 401，说明 token 无效或过期
      console.error('Token expired or invalid');
      localStorage.removeItem('token');  // 清除无效的 token
      window.location.href = '/login';    // 跳转到登录页
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;  // 导出配置好的 axios 实例
