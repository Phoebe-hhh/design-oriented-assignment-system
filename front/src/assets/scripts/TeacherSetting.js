import axios from 'axios';

export default {
  data() {
    return {
      activeMenu: 'settings', // 当前选中的菜单项
      passwordForm: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      notificationSettings: true, // 是否开启通知
    };
  },
  methods: {
    handleMenuSelect(index) {
      if (index === 'TeacherCourse') {
        this.$router.push({ name: 'TeacherCourse' });
      } else if (index === 'TeacherHome') {
        this.$router.push({ name: 'TeacherHome' });
      }else if(index === 'TeacherGrading'){
        this.$router.push({name: 'TeacherGrading'});
      }
       else if (index === 'settings') {
        this.$router.push({ name: 'settings' });
      }else if(index === 'TeacherCalendar') {
        this.$router.push({ name: 'TeacherCalendar' });
      }
    },

    // 退出登录
    logout() {
      localStorage.removeItem('token');  // 删除本地存储的 token
      this.$router.push('/');      // 重定向到登录页面
    },

    // 修改密码
    async changePassword() {
      const { currentPassword, newPassword, confirmPassword } = this.passwordForm;
      
      if (newPassword !== confirmPassword) {
        this.$message.error('新密码与确认密码不匹配');
        return;
      }

      try {
        const token = localStorage.getItem('token');
        console.log("token",token);
        const response = await axios.post('http://localhost:3000/api/changePwd', {
          currentPassword,
          newPassword
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          this.$message.success('密码修改成功');
          this.passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };  // 重置表单
        } else {
          this.$message.error('修改密码失败');
        }
      } catch (error) {
        console.error('Error changing password:', error);
        this.$message.error('修改密码失败，请稍后重试');
      }
    },
  }
};