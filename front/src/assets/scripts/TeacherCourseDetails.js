import axios from 'axios';
import { ElMessage, ElTooltip } from 'element-plus';
import { jwtDecode } from 'jwt-decode';

export default {
  data() {
    return {
      course: {},
      assignments: [],
      filteredAssignments: [],
      filterStatus: "全部",
      errorMessage: '',
      tableKey: 0,
      assignmentDialogVisible: false,
      assignmentForm: {
        title: '',
        content: '',
        gradingMethods: [],
        gradingPercentage: {},
        startDate: '',
        dueDate: '',
        files:[],
        criteriagroupId: "none", // 评价组ID

      },
      criteriagroupDialogVisible: false, // 评价组详情弹窗是否显示
      criteriagroups: [], // 评价组列表
      criteriagroupDetails: null, // 当前选择的评价组详情
      loggedInUserId:[],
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
  methods: {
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

    //文件处理相关
    handleUploadError(error, files, fileList) {
      ElMessage.error("文件上传错误");
    },
    
    beforeUpload(files) {
      const isPdf = files.type === 'application/pdf' || files.type === 'application/msword' || files.type === 'application/vnd.ms-powerpoint';
      if (!isPdf) {
        ElMessage.error('只允许上传 PDF、Word 和 PPT 文件!');
      }
      return isPdf;
    },

    handleUploadSuccess(response, files, fileList) {
      console.log(response);
      if (response.success) {
        const fileUrls = response.fileUrls;  // 获取返回的 fileUrl
        this.assignmentForm.files.push({ name: files.name, url: fileUrls[0] });
        console.log("Uploaded files URL:", fileUrls);  // 打印上传文件的 URL
        ElMessage.success("文件上传成功！");
      } else {
        ElMessage.error("文件上传失败！");
      }
    },    
    //提交作业至后端
    async submitAssignment() {
      console.log("提交作业", this.assignmentForm.files); // 确认文件数据
    
      if (!this.isFormValid) return;
    
      // 格式化日期
      const formatDate = (date) => {
        const d = new Date(date);
        return d.toISOString().slice(0, 19).replace('T', ' '); // 转换为 'YYYY-MM-DD HH:MM:SS'
      };
    
      // 准备提交的作业数据
      const payload = {
        courseId: this.$route.params.courseId,
        title: this.assignmentForm.title,
        content: this.assignmentForm.content,
        gradingMethods: this.assignmentForm.gradingMethods,
        gradingPercentage: {
          ...this.assignmentForm.gradingPercentage,
          "Teacher-assessment": this.teacherGradingPercentage
        },
        startDate: formatDate(this.assignmentForm.startDate),
        dueDate: formatDate(this.assignmentForm.dueDate),
        attachments: this.assignmentForm.files,
        criteriagroupId: this.assignmentForm.criteriagroupId
      };
      
      console.log("提交的作业数据:", payload.attachments); // 调试提交数据
    
      try {
        // 提交作业数据到后端
        const response = await axios.post('http://localhost:3000/api/assignmentsInsert', payload);
        if (response.data.success) {
          ElMessage.success("作业布置成功！");
          this.assignmentDialogVisible = false;
          this.fetchCourseAndAssignments(this.$route.params.courseId);
        } else {
          ElMessage.error("提交失败，请重试！");
        }
      } catch (error) {
        console.error('Error details:', error);
        ElMessage.error("提交失败，请重试！");
      }
    },    
    //评价相关
    async loadCriteriagroups() {
      try {
        const response = await this.$axios.get(`http://localhost:3000/api/getCriteria?teacher_id=${this.loggedInUserId}`);
        this.criteriagroups = response.data;
      } catch (error) {
        console.error("获取评价组失败", error);
      }
    },
    // 查看评价组详情
    viewCriteriagroupDetails() {
      console.log("查看评价组详情");
      const criteriagroupId = this.assignmentForm.criteriagroupId;
      // 找到对应的评价组
      const selectedCriteriagroup = this.criteriagroups.find(
        group => group.id === criteriagroupId
      );
      this.criteriagroupDetails = selectedCriteriagroup; // 设置选择的评价组详情
      this.criteriagroupDialogVisible = true; // 显示评价组详情弹窗
    },

    goBack() {
      this.$router.push({ name: 'TeacherCourse' });
    },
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
    async fetchCourseAndAssignments(courseId) {
      try {
        const response = await axios.get(`/api/assignmentsDetails?courseId=${courseId}`);
        if (response.data.success) {
          this.course = response.data.course;
          this.assignments = response.data.assignments;
          this.filteredAssignments = [...this.assignments];
          console.log("课程数据:", this.assignments);
        }
      } catch (error) {
        ElMessage.error("获取数据失败，请检查网络连接");
      }
    },
    filterAssignments() {
      const now = new Date();
      console.log("当前时间", now);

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

    viewAssignmentDetails(assignmentId) {
      const courseId = this.$route.params.courseId;
      this.$router.push({ name: 'TAssigmentsDetail', params: { id: assignmentId }, query: { courseId }});
      console.log("courseId",courseId);
      console.log("assignmentId",assignmentId);

    }
  },
  mounted() {
        const token = localStorage.getItem('token');
        console.log(token);
        if (token) {
            const decodedToken = jwtDecode(token);  // 解码 token
            this.loggedInUserId = decodedToken.id;  // 提取用户 ID
        }
        console.log("teacherId",this.loggedInUserId)  // 从 localStorage 获取教师 ID
        this.loadCriteriagroups(); // 页面创建时加载评价组
  },
};