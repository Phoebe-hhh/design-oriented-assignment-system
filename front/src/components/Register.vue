<style src="../assets/styles/Register.css" scoped></style>

<template>
  <el-header class="global-header">
    <div class="system-title">Design-Oriented Assignment Evaluation System</div>
  </el-header>

  <div class="register-page">
    <div class="register-card">
      <h1 class="register-title">User Registration</h1>

      <el-form
        :model="form"
        ref="form"
        label-position="top"
        class="register-form"
        status-icon
      >
        <el-form-item label="Username" :rules="usernameRules">
          <el-input v-model="form.username" placeholder="Please enter your username" />
        </el-form-item>

        <el-form-item label="Password" :rules="passwordRules">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="Please enter your password"
            show-password
          />
        </el-form-item>

        <el-form-item label="Confirm Password" :rules="confirmPasswordRules">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="Please confirm your password"
            show-password
          />
        </el-form-item>

        <el-form-item label="Role" :rules="roleRules">
          <el-select v-model="form.role" placeholder="Please select your role" style="width:100%">
            <el-option label="Student" value="student" />
            <el-option label="Teacher" value="teacher" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="form.role === 'student'" label="Class">
          <el-select v-model="form.class_id" placeholder="Please select your class" style="width:100%">
            <el-option label="Class 1" value="1" />
            <el-option label="Class 2" value="2" />
            <el-option label="Class 3" value="3" />
            <el-option label="Class 4" value="4" />
            <el-option label="Class 5" value="5" />
          </el-select>
        </el-form-item>

        <el-button
          type="primary"
          class="register-button"
          :loading="loading"
          @click="register"
        >
          Register
        </el-button>

        <div class="back-link">
          Already have an account?
          <router-link to="/">Log in</router-link>
        </div>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import { ElMessage } from 'element-plus';


export default {
  data() {
    return {
      form: {
        username: '',
        password: '',
        confirmPassword: '',
        role: '',  // 默认角色
        class_id: ''  // 仅学生使用
      },
      errorMessage: '',
      loading: false,
      usernameRules: [
        { required: true, message: 'Please input your username', trigger: 'blur' }
      ],
      passwordRules: [
        { required: true, message: 'Please input your password', trigger: 'blur' },
        { min: 6, message: 'Password must be at least 6 characters', trigger: 'blur' }
      ],
      confirmPasswordRules: [
        { required: true, message: 'Please confirm your password', trigger: 'blur' },
        { validator: this.validateConfirmPassword, trigger: 'blur' }
      ],
      roleRules: [
        { required: true, message: 'Please select your role', trigger: 'change' }
      ],
    };
  },
  methods: {
    validateConfirmPassword(rule, value, callback) {
      if (value !== this.form.password) {
        callback(new Error('Passwords do not match'));
      } else {
        callback();
      }
    },
    handleRoleChange() {
      if (this.form.role === 'teacher') {
        this.form.class_id = ''; // 教师不需要班级
      }
    },
    register() {
      this.loading = true;
      this.$refs.form.validate(valid => {
        if (valid) {
          axios.post('http://localhost:3000/register', {
            username: this.form.username,
            password: this.form.password,
            role: this.form.role,
            class_id: this.form.role === 'student' ? this.form.class_id : null
          })
          .then(response => {
            console.log('Registration successful', response.data);

            // 弹出成功提示
            ElMessage({
              message: '账号注册成功! 即将跳转至登陆界面...',
              type: 'success',
            });

            // 也可以使用 setTimeout 自动跳转
            setTimeout(() => {
              this.$router.push('/');
            }, 3000);
          })
          .catch(error => {
            console.error('Registration failed', error);
            this.errorMessage = error.response?.data?.error || 'Registration failed';
          })
          .finally(() => {
            this.loading = false;
          });
        }
      });
    }
  }
};
</script>

