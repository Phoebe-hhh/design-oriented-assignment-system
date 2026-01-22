import axios from 'axios';

export default {
  data() {
    return {
      activeMenu: "courses", // 默认激活的菜单项
      searchQuery: "", // 搜索关键词
      courses: [], // 存储课程数据
    };
  },

  computed: {
    // 根据搜索关键词过滤课程
    filteredCourses() {
      return this.courses.filter((course) =>
        course.name.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    },
  },

  methods: {
    // 处理菜单选择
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

    viewCourseDetails(courseId) {
      this.$router.push(`/TeacherCourseDetails/${courseId}`); 
      
    },
    // 获取当前教师的所有课程
    async fetchCourses() {
      try {
        const token = localStorage.getItem('token'); // 从 localStorage 获取 token
        console.log("token",token)
        const response = await axios.get('http://localhost:3000/api/courses', {
          headers: {
            Authorization: `Bearer ${token}`, // 添加 token 到请求头
          },
        });

        // 将返回的课程数据存储到 courses 数组中
        this.courses = response.data;
      } catch (error) {
        console.error("获取课程数据失败:", error);
      }
    },
  },

  created() {
    this.fetchCourses(); // 组件创建时获取课程数据
  },
};
