import axios from 'axios';
import { ElMessage, ElTooltip } from 'element-plus';
import { jwtDecode } from 'jwt-decode';  // 使用命名导入

export default {
  data() {
    return {
      course: {},
      assignments: [],
      filteredAssignments: [],
      filterStatus: "All",
      errorMessage: '',
      tableKey: 0,
      assignmentDialogVisible: false,
      assignmentForm: {
        title: '',
        content: '',
        gradingMethods: [],
        gradingPercentage: {},
        startDate: '',
        dueDate: ''
      },
      userId:"",

    };
  },
  computed: {
    teacherGradingPercentage() {
      let totalOther = Object.values(this.assignmentForm.gradingPercentage).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
      return Math.max(0, 100 - totalOther);
    },
    isFormValid() {
      let errors = {};

      if (!this.assignmentForm.title.trim()) {
        errors.title = "作业标题不能为空";
      }

      if (!this.assignmentForm.content.trim()) {
        errors.content = "作业内容不能为空";
      }

      if (!this.assignmentForm.startDate) {
        errors.startDate = "请选择开始时间";
      }

      if (!this.assignmentForm.dueDate) {
        errors.dueDate = "请选择截止时间";
      }

      let totalPercentage = Object.values(this.assignmentForm.gradingPercentage).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
      if (totalPercentage > 100) {
        errors.gradingPercentage = "评分占比总和不能超过100%";
      }

      this.errorMessage = {
        ...errors,
        tooltip: Object.values(errors).length ? Object.values(errors)[0] : ''
      };

      return Object.keys(errors).length === 0;
    },
    errorMessage() {
      if (!this.assignmentForm.title.trim()) return "作业标题不能为空";
      if (!this.assignmentForm.content.trim()) return "作业内容不能为空";
      if (!this.assignmentForm.startDate) return "请选择开始时间";
      if (!this.assignmentForm.dueDate) return "请选择截止时间";
  
      if (this.assignmentForm.gradingMethods.length > 0) {
        for (const method of this.assignmentForm.gradingMethods) {
          if (!this.assignmentForm.gradingPercentage[method] || isNaN(parseFloat(this.assignmentForm.gradingPercentage[method]))) {
            return `请填写${method}的评分占比`;
          }
        }
  
        let totalPercentage = Object.values(this.assignmentForm.gradingPercentage).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
        if (totalPercentage > 100) return "评分占比总和不能超过100%";
      }
      return "";
    }
  },
  created() {
    const courseId = this.$route.params.courseId;
    if (courseId) {
      this.fetchCourseAndAssignments(courseId);
    }
  },
  mounted() {
    const token = localStorage.getItem("token");
    if (token) {
      const decodedToken = jwtDecode(token);  // 解码 token
      this.userId = decodedToken.id;  // 提取用户 ID
    }
    this.fetchScores();
  },
  methods: {
    fetchScores(assignmentId) {
      this.filteredAssignments.forEach(async (assignment) => {
        try {
          const response = await axios.get('http://localhost:3000/api/getTotalScore', {
            params: { assignmentId: assignment.id, userId: this.userId }
          });
          if (response && response.data && response.data.totalScore !== undefined) {
            // 如果接口返回了总分，存储它
            assignment.score = response.data.totalScore;
          } else {
            // 如果没有分数，显示 '-'
            assignment.score = '-';
          }
          // 强制更新视图
          this.$forceUpdate();
        } catch (error) {
          console.error("获取分数失败:", error);
          ElMessage.error("获取分数失败");
        }
      });
    },
    openAssignmentDialog() {
      this.assignmentDialogVisible = true;
    },
    updateGradingPercentage() {
      Object.keys(this.assignmentForm.gradingPercentage).forEach(method => {
        if (!this.assignmentForm.gradingMethods.includes(method)) {
          delete this.assignmentForm.gradingPercentage[method];
        }
      });
    },

    goBack() {
      this.$router.push({ name: 'StudentCourse' });
    },
    handleMenuSelect(index) {
      if (index === 'StudentCourse') {
        this.$router.push({ name: 'StudentCourse' });
      }
      if (index === 'StudentHome') {
        this.$router.push({ name: 'StudentHome' });
      }
      if(index === 'StudentCalendar'){
        this.$router.push({ name: 'StudentCalendar' });
      }
      if(index === 'StudentSetting'){
        this.$router.push({ name: 'StudentSetting' });
      }
    },
    async fetchCourseAndAssignments(courseId) {
      try {
        const response = await axios.get(`/api/assignmentsDetails?courseId=${courseId}`);
        if (response.data.success) {
          this.course = response.data.course;
          this.assignments = response.data.assignments;
          this.filteredAssignments = [...this.assignments];  // 复制作业数据
          // 为每个作业获取分数
          this.filteredAssignments.forEach(async (assignment) => {
            this.fetchScores(assignment.id);  // 为每个作业获取评分
          });
        }
      } catch (error) {
        ElMessage.error("获取数据失败，请检查网络连接");
      }
    },    
    filterAssignments() {
      const now = new Date();

      this.filteredAssignments = this.assignments.filter((assignment) => {
        const start = new Date(assignment.start_date);
        const due = new Date(assignment.due_date);

        if (this.filterStatus === "All") return true;
        if (this.filterStatus === "Not Started") return now < start;
        if (this.filterStatus === "In Progress") return now >= start && now <= due;
        if (this.filterStatus === "Closed") return now > due;
        return true;
      });

      this.tableKey++; // 更新表格
    },

    viewAssignmentDetails(assignment) {
      this.postLogIfNeeded(assignment)
      const courseId = this.$route.params.courseId;
      // console.log("assignment.due_date",assignmentId)
      this.$router.push({ name: 'StudentAssigmentsDetail', params: { id: assignment.id }, query: { courseId }});

    },
    async postLogIfNeeded(assignment) {
      const now = new Date();
      const dueDate = new Date(assignment.due_date);
      if (now < dueDate) {
        // 作业截止日期还未到，发送日志
        try {
          const logData = {
            userId: this.userId,  // 确保有有效的用户ID
            assignmentId: assignment.id,
            actionType: "view_assignment",
            details: `Viewed assignment ${assignment.title} details`
          };
          const response = await axios.post('http://localhost:3000/api/postLogAction', logData);
          console.log('Log posted:', response.data);
        } catch (error) {
          console.error('Error posting log:', error);
          this.$message.error('无法记录日志');
        }
      }
    }
  }
};