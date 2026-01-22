<style src="../assets/styles/LoginPage.css" scoped></style>

<template>
    <el-header class="global-header">
      <div class="system-title">Design-Oriented Assignment Evaluation System</div>
    </el-header>
  <div class="login-page" :class="{ 'login-success': loginSuccess }">
    <div class="login-card">
    <h1 class="login-title">User Login</h1>


      <el-form 
        :model="form" 
        ref="form" 
        label-position="top"
        class="login-form"
        status-icon>

        <el-form-item label="Username" :rules="usernameRules">
          <el-input 
            v-model="form.username" 
            placeholder="Please enter your username"
            size="large" />
        </el-form-item>

        <el-form-item label="Password" :rules="passwordRules">
          <el-input
            v-model="form.password"
            placeholder="Please enter your password"
            type="password"
            size="large"
            show-password />
        </el-form-item>

        <el-form-item label="Role" :rules="roleRules">
          <el-select 
            v-model="userRole" 
            placeholder="Please select your role"
            size="large"
            style="width:100%">
            <el-option label="Student" value="student" />
            <el-option label="Teacher" value="teacher" />
          </el-select>
        </el-form-item>

        <el-button 
          type="primary"
          size="large"
          class="login-button"
          :loading="loading"
          @click="login">
          Login
        </el-button>

        <div class="register-link">
          No account? <router-link to="/register">Register now</router-link>
        </div>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
      </el-form>
    </div>
  </div>
</template>


<script>
// import { Refresh } from '@element-plus/icons-vue/dist/types';
import axios from 'axios';  // 导入 axios

export default {
  data() {
    return {
      form: {
        username: '',
        password: ''
      },
      userRole: '',  // 默认选择学生角色
      errorMessage: '',
      loading: false,  // 控制按钮加载状态
      usernameRules: [
        { required: true, message: 'Please input your username', trigger: 'blur' }
      ],
      passwordRules: [
        { required: true, message: 'Please input your password', trigger: 'blur' }
      ],
      roleRules: [
        { required: true, message: 'Please select your role', trigger: 'blur' }
      ]
    };
  },
  methods: {
    login() {
      this.loading = true;  // 启动加载状态
      this.$refs.form.validate(valid => {
        if (valid) {
          // 发送登录请求
          axios
            .post('http://localhost:3000/login', {
              username: this.form.username,
              password: this.form.password,
              userRole: this.userRole  // 传递角色信息
            })
            .then(response => {
              console.log('Login successful', response.data);
              localStorage.setItem('token', response.data.token);  // 保存 token  
              localStorage.setItem('userId', response.data.id);       // 保存 userId

              // 登录成功后，立即调用系统通知接口
              axios
                .post(
                  'http://localhost:3000/send-system',
                  {}, // 如果接口需要传递参数，可以在这里添加
                  { headers: { 'Content-Type': 'application/json' } }
                )
                .then(notifyResponse => {
                  console.log('System notifications refreshed', notifyResponse.data);
                })
                .catch(notifyError => {
                  console.error('Failed to refresh system notifications', notifyError);
                });

              // 根据返回的角色信息来判断跳转
              const role = response.data.userRole;
              if (role === 'teacher') {
                this.$router.push('/TeacherHome');  // 跳转到教师首页
              } else {
                this.$router.push('/StudentHome');    // 跳转到学生首页
              }
            })
            .catch(error => {
              console.error('Login failed', error);
              if (error.response && error.response.data) {
                this.errorMessage = error.response.data.error || 'Login failed';
              } else {
                this.errorMessage = 'An error occurred. Please try again later.';
              }
            })
            .finally(() => {
              this.loading = false;  // 恢复加载状态
            });
        }
      });
    }
  }
};
</script>