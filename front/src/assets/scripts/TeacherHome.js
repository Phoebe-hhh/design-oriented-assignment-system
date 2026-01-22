import axios from 'axios';
import * as echarts from 'echarts';
import FullCalendar from '@fullcalendar/vue3';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import rrulePlugin from '@fullcalendar/rrule';

import { ElMessage, ElTooltip } from 'element-plus';
import { jwtDecode } from 'jwt-decode';

import { RRule } from 'rrule' // 如果需要自己构造 RRule 对象

const dayOfWeekMap = {
  0: RRule.SU,
  1: RRule.MO,
  2: RRule.TU,
  3: RRule.WE,
  4: RRule.TH,
  5: RRule.FR,
  6: RRule.SA
};
export default {
  components: { FullCalendar },
  data() {

    return {
      totalAssignmentsAll:"",
      activeMenu: "TeacherHome",
      selectedCourse: null,
      courses: [],
      averageScore: 0,
      totalAssignments: 0,
      totalpendingAssignmentsCount: 0,
      pendingAssignmentsCount: 0,
      totalgradedAssignmentsCount: 0,
      gradedAssignmentsCount: 0,
      gradingProgress: 0,
      notifications: [
        { timestamp: "", message: "", color: "" }
       
      ],
      assignmentsScores: [80, 85, 90, 75, 88],
      chartInstance: null,
      errorMessage: "",
      calendarDate: new Date(),
      calendarOptions: {
        plugins: [dayGridPlugin, interactionPlugin, rrulePlugin],
        initialView: 'dayGridMonth',
        events: []
      },
      publishDialogVisible: false,
      publishForm: {
        message: ""
      },
      allNotificationsDialogVisible: false,
      assignmentDialogVisible: false, // 控制弹窗的显示和隐藏
      assignmentForm: {
        title: '',              // 作业标题
        content: '',            // 作业内容
        courseId: '',           // 选择课程的 ID
        gradingMethods: [],     // 评分方式
        gradingPercentage: {},  // 评分占比
        startDate: '',          // 开始时间
        dueDate: '',             // 截止时间
        files:[],
        criteriagroupId: "none", // 评价组ID
      },
      courses: [],  // 存储课程列表
      criteriagroupDialogVisible: false, // 评价组详情弹窗是否显示
      criteriagroups: [], // 评价组列表
      criteriagroupDetails: null, // 当前选择的评价组详情
      loggedInUserId:[],
      showScoreDialog: false,      // 是否显示对话框
      assignments: [],             // 当前课程的作业列表
      selectedAssignment: null,    // 用户选择的作业ID
      selectedCourseForDialog: null, // 区分：对话框用的

    };
  },
  created() {
    this.calendarOptions.eventContent = this.renderEventContent;
    this.fetchCourses();
    this.fetchGradingProgress();
    this.fetchNotifications(); // 加载通知数据

  },
  computed: {
    // 计算教师评分占比
    teacherGradingPercentage() {
      const totalOther = Object.values(this.assignmentForm.gradingPercentage).reduce(
        (sum, val) => sum + (parseFloat(val) || 0),
        0
      );
      return Math.max(0, 100 - totalOther);
    },

    // 表单验证
   isFormValid() {
      let errors = {};

      if (!this.assignmentForm.title.trim()) {
        errors.title = "Assignment title cannot be empty";
      }

      if (!this.assignmentForm.content.trim()) {
        errors.content = "Assignment content cannot be empty";
      }

      if (!this.assignmentForm.startDate) {
        errors.startDate = "Please select the start time";
      }

      if (!this.assignmentForm.dueDate) {
        errors.dueDate = "Please select the end time";
      }

      let totalPercentage = Object.values(this.assignmentForm.gradingPercentage).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
      if (totalPercentage > 100) {
        errors.gradingPercentage = "Total grading percentage cannot exceed 100%";
      }

      this.errorMessage = {
        ...errors,
        tooltip: Object.values(errors).length ? Object.values(errors)[0] : ''
      };

      return Object.keys(errors).length === 0;
    },

    errorMessage() {
      if (!this.assignmentForm.title.trim()) return "Assignment title cannot be empty";
      if (!this.assignmentForm.content.trim()) return "Assignment content cannot be empty";
      if (!this.assignmentForm.startDate) return "Please select the start time";
      if (!this.assignmentForm.dueDate) return "Please select the end time";

      if (this.assignmentForm.gradingMethods.length > 0) {
        for (const method of this.assignmentForm.gradingMethods) {
          if (!this.assignmentForm.gradingPercentage[method] || isNaN(parseFloat(this.assignmentForm.gradingPercentage[method]))) {
            return `Please fill in the grading percentage for ${method}`;
          }
        }
  
        let totalPercentage = Object.values(this.assignmentForm.gradingPercentage).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
        if (totalPercentage > 100) return "Total grading percentage cannot exceed 100%";
      }
      return "";
    }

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

    async fetchGradingProgress() {
      
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/gradingProgress', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const { totalAssignments, totalPending, totalGraded, gradingProgress } = response.data;
        this.gradingProgress = !isNaN(gradingProgress) ? gradingProgress : 0;
        this.totalAssignments = totalAssignments;
        this.totalpendingAssignmentsCount = totalPending;
        this.totalgradedAssignmentsCount = totalGraded;
      } catch (error) {
        console.error('Error fetching grading progress', error);
      }
    },

    async fetchCourses() {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/course-stats', {
          headers: { Authorization: `Bearer ${token}` },
        });
        this.courses = response.data;

        if (this.courses.length > 0) {
          this.selectedCourse = this.courses[0];
          this.fetchCourseStats(this.selectedCourse.course?.id);
          this.loadCalendarData();
        }
      } catch (error) {
        console.error('Error fetching courses', error);
      }
    },
    // 获取课程统计数据
    async fetchCourseStats(courseId) {
      this.averageScore = 0;
      this.totalAssignments = 0;
      if (!courseId) {
        console.error('Course ID is required!');
        return;
      }

      try {
        // 获取总评分数据
        const response = await axios.get(
          `http://localhost:3000/api/getTotalScore?courseId=${courseId}`,
          {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          }
        );
        const courseStats = response.data;

        if (courseStats && courseStats.length > 0) {
          // 先筛选出状态为 completed 的统计数据
          const completedStats = courseStats.filter(
            (stat) => stat.status === 'completed'
          );

          if (completedStats.length > 0) {
            // 计算平均分（只计算 completed 的）
            const totalScore = completedStats.reduce(
              (acc, curr) => acc + parseFloat(curr.totalScore || 0),
              0
            );
            this.averageScore = (totalScore / completedStats.length).toFixed(2);
            // 如果想显示所有作业的总数，则可以保留 courseStats.length
            // 这里为了与「只计算 completed」的逻辑保持一致，示例中只展示 completed 的数量
            this.totalAssignments = completedStats.length;
          } else {
            this.averageScore = 0;
            this.totalAssignments = 0;
            console.warn('No assignments with completed status found.');
          }
        } else {
          console.error('Course stats not found');
        }

        // 获取作业信息
        const assignmentsResponse = await axios.get(
          `http://localhost:3000/api/assignmentsDetails?courseId=${courseId}`
        );
        const assignments = assignmentsResponse.data.assignments;

        if (assignments && assignments.length > 0) {
          // 如果也需要对作业列表进行筛选，只统计 completed 作业，可以加上类似逻辑
          // const completedAssignments = assignments.filter(a => a.status === 'completed');
          this.totalAssignments = assignments.length;
          this.assignmentsTitles = assignments.map((assignment) => assignment.title);

          // 获取每个作业的平均分
          const averageScores = await Promise.all(
            assignments.map((assignment) =>
              this.fetchAssignmentAverageScore(assignment.id)
            )
          );

          this.assignmentsScores = averageScores;
          this.updateChart();
        }
      } catch (error) {
        console.error('Error fetching course stats:', error);
      }

      // 获取总的批改进度
      try {
        // 获取课程统计信息（所有课程）
        const responseforCourse = await axios.get(
          'http://localhost:3000/api/course-stats',
          {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          }
        );

        let totalAssignments = 0;
        let totalPendingAssignments = 0;
        let totalGradedAssignments = 0;

        // 累加所有课程的作业统计信息
        responseforCourse.data.forEach((course) => {
          totalAssignments += course.totalAssignments || 0;
          totalPendingAssignments += course.pendingAssignmentsCount || 0;
          totalGradedAssignments += course.gradedAssignmentsCount || 0;
        });

        // 设置显示的数据
        this.totalAssignmentsAll = totalAssignments;
        this.totalpendingAssignmentsCount = totalPendingAssignments;
        this.totalgradedAssignmentsCount = totalGradedAssignments;

        // 计算批改进度
        this.gradingProgress = (
          (totalGradedAssignments / (totalGradedAssignments+totalPendingAssignments)) *
          100
        ).toFixed(2);
      } catch (error) {
        console.error('Error fetching course stats:', error);
      }
    },

    //获取详细通知
    async fetchNotifications() {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/getNotification', {
          headers: { Authorization: `Bearer ${token}` }
        });
        // 假设接口返回 { notifications: [...] }
        this.notifications = response.data.notifications;
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    },

    
    loadCalendarData() {
      if (!this.calendarDate) {
        console.error('calendarDate is not defined');
        return;
      }
    
      let events = [];
      const colors = [
        '#64B5F6', '#B39DDB', '#81C784', '#FFECB3', '#FFAB91',
        '#E1BEE7', '#A5D6A7', '#BBDEFB', '#E0F2F1', '#E8F5E9',
        '#F3E5F5', '#F1F8E9', '#FFF3E0', '#FCE4EC', '#E0F7FA', '#E3F2FD',
      ];
    
      // 遍历所有课程
      this.courses.forEach((courseObj, courseIndex) => {
        if (!courseObj.course || !courseObj.course.info) return;
    
        const courseName = courseObj.course.name;
        const courseColor = colors[courseIndex % colors.length];
    
        // 遍历课程 info 里面的每一条上课时间
        Object.entries(courseObj.course.info).forEach(([classId, schedule]) => {
          if (!schedule || !schedule.time) return;
    
          // 第一次上课时间
          const eventStart = new Date(schedule.time.replace(' ', 'T'));
          const dayOfWeek = eventStart.getDay(); // 0-6, 对应 周日-周六
          
          
          const calendarEvent = {
            title: courseName,
            rrule: {
              freq: 'weekly',
              dtstart: eventStart,       // 第一次上课的实际日期
              interval: 1,               // 每周一次
              byweekday: dayOfWeekMap[dayOfWeek], // 例如 周一
              count: 16,                   // 重复 16 次, 自行决定
            },
            backgroundColor: courseColor,
            borderColor: courseColor,
            textColor: '#ffffff',
            extendedProps: {
              classId: classId,
              time: schedule.time,
              location: schedule.location,
            }
          };
    
          events.push(calendarEvent);
        });
      });
    
      // 将构造好的 events 交给 fullCalendar
      this.calendarOptions.events = events;
    
      // 如果要强制刷新
      this.$nextTick(() => {
        if (this.$refs.calendar) {
          let calendarApi = this.$refs.calendar.getApi();
          calendarApi.removeAllEvents();
          events.forEach(event => {
            calendarApi.addEvent(event);
          });
        }
      });
    },    
    

    renderEventContent(eventInfo) {
      const { event } = eventInfo;
      const classId = event.extendedProps.classId || '';
      const time = event.extendedProps.time || '';
      const location = event.extendedProps.location || '';
      const html = `
        <div class="custom-event">
          <div class="event-title">${event.title} </div>
          <div class="event-location">${location}</div>
        </div>
      `;
      return { html };
    },

    handleCourseChange() {
      if (this.selectedCourse?.course?.id) {
        this.fetchCourseStats(this.selectedCourse.course.id);
      }
    },

    async fetchAssignmentAverageScore(assignmentId) {
      try {
        const response = await axios.get(`http://localhost:3000/api/getTotalScore?assignmentId=${assignmentId}`);
        let scores = response.data;
        
        // 如果接口返回的是一个带有 message 的对象，比如 { message: '未找到对应的评分记录' }
        if (scores && scores.message) {
          console.warn('Server returned a message:', scores.message);
          return 0; // 或者根据业务需求做其他处理
        }
    
        // 如果不是数组，则包装成数组
        if (!Array.isArray(scores)) {
          scores = [scores];
        }
    
        // 过滤只取 completed 状态的成绩
        const completedScores = scores.filter(score => score.status === 'completed');
        const totalScore = completedScores.reduce((acc, score) => acc + parseFloat(score.total_score || 0), 0);
        
        return completedScores.length > 0 ? (totalScore / completedScores.length).toFixed(2) : 0;
      } catch (error) {
        console.error('Error fetching assignment score:', error);
        return 0;
      }
    },    

    // 更新图表
    updateChart() {
      this.$nextTick(() => {
        const chartDom = document.getElementById('scoreChart');
        if (!chartDom) {
          console.error("ECharts 容器未找到");
          return;
        }
        if (this.chartInstance) {
          this.chartInstance.dispose();
        }
        this.chartInstance = echarts.init(chartDom);
        const option = {
          tooltip: { trigger: 'axis' },
          xAxis: {
            type: 'category',
            data: this.assignmentsTitles,
          },
          yAxis: { type: 'value' },
          series: [{
            data: this.assignmentsScores,
            type: 'line',
            smooth: true,
            itemStyle: { color: '#4CAF50' },
          }],
        };
        this.chartInstance.setOption(option);
      });
    },

    // 课程选择变化时调用
    handleCourseChange(course) {
      this.fetchCourseStats(course.id);
    },
    // 从后端获取通知数据
    async fetchNotifications() {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/getNotification', {
          headers: { Authorization: `Bearer ${token}` }
        });
        // 假设接口返回 { notifications: [...] }
        this.notifications = response.data.notifications;
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    },

    // 打开发布通知弹窗（之前已有实现）
    openPublishNotificationDialog() {
      this.publishDialogVisible = true;
    },

    // 提交发布通知（调用后端接口创建通知）
    async submitNotification() {
      if (!this.publishForm.message.trim()) {
        this.$message.warning('Please enter notification content');
        return;
      }
      try {
        const token = localStorage.getItem('token');
        const response = await axios.post(
          'http://localhost:3000/create',
          { message: this.publishForm.message },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        this.$message.success('Notification published successfully');
        this.publishDialogVisible = false;
        this.publishForm.message = '';
        // 重新加载通知数据（包括教师自己发布的通知）
        this.fetchNotifications();
      } catch (error) {
        console.error('Error publishing notification:', error);
        this.$message.error('Notification publishing failed');
      }
    },

    // 打开查看全部通知弹窗
    openAllNotificationsDialog() {
      this.allNotificationsDialogVisible = true;
    },

    // 打开发布作业弹窗
    handleCreateAssignment() {
      this.assignmentDialogVisible = true;
    },


    // 提交作业
    //文件处理相关
    handleUploadError(error, files, fileList) {
      ElMessage.error("Attachments upload failed!");
    },
    
    beforeUpload(files) {
      const isPdf = files.type === 'application/pdf' || files.type === 'application/msword' || files.type === 'application/vnd.ms-powerpoint';
      if (!isPdf) {
        ElMessage.error('Only PDF, Word and PPT files are allowed!');
      }
      return isPdf;
    },

    handleUploadSuccess(response, files, fileList) {
      if (response.success) {
        const fileUrls = response.fileUrls;  // 获取返回的 fileUrl
        this.assignmentForm.files.push({ name: files.name, url: fileUrls[0] });
        ElMessage.success("File uploaded successfully!");
      } else {
        ElMessage.error("File upload failed!");
      }
    }, 

    async submitAssignment() {
      if (!this.isFormValid) return;

      try {
        // 格式化时间
        const startDate = new Date(this.assignmentForm.startDate).toISOString().slice(0, 19).replace('T', ' ');
        const dueDate = new Date(this.assignmentForm.dueDate).toISOString().slice(0, 19).replace('T', ' ');

        // 构建提交数据
        const payload = {
          ...this.assignmentForm,
          gradingPercentage: {
            ...this.assignmentForm.gradingPercentage,
            教师评: this.teacherGradingPercentage,
          },
          startDate,
          dueDate,
          attachments: this.assignmentForm.files // 直接提交文件数组而非 JSON 字符串
        };

        // 调用后端接口
        const token = localStorage.getItem('token');
        const response = await axios.post('http://localhost:3000/api/assignmentsInsert', payload, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 200) {
          this.$message.success('Assignment published successfully');
          this.assignmentDialogVisible = false;
          this.resetForm();
        }
      } catch (error) {
        console.error('发布作业失败', error);
        this.$message.error('Assignment publishing failed,please try again later');
      }
    },
    
    // 重置表单
    resetForm() {
      this.assignmentForm = {
        title: '',
        content: '',
        courseId: '',
        gradingMethods: [],
        gradingPercentage: {},
        startDate: '',
        dueDate: '',
      };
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
      const criteriagroupId = this.assignmentForm.criteriagroupId;
      // 找到对应的评价组
      const selectedCriteriagroup = this.criteriagroups.find(
        group => group.id === criteriagroupId
      );
      this.criteriagroupDetails = selectedCriteriagroup; // 设置选择的评价组详情
      this.criteriagroupDialogVisible = true; // 显示评价组详情弹窗
    },
    handleShowScoreDialog(){
      this.showScoreDialog = true;
    },
    // 当选择了课程后，调用接口获取该课程的作业列表
    async fetchAssignments(courseId) {
      this.selectedAssignment = '';

      try {
        const res = await axios.get(`http://localhost:3000/api/assignmentsDetails?courseId=${courseId.course.id}`);
        if (res.data && res.data.success) {
          this.assignments = res.data.assignments || [];
        } else {
          this.assignments = [];
        }
      } catch (error) {
        console.error('获取作业列表失败:', error);
      }
    },
    handleGoToScoreDetail() {
      if (!this.selectedCourse || !this.selectedAssignment) {
        this.$message.warning('Please select both course and assignment');
        return;
      }
      // 关闭对话框
      this.showScoreDialog = false;

      // 跳转到 TScoreDetail 页面，带上所需参数
      // 如果是同一个前端项目，可以用 this.$router.push
      // 如果是不同地址 http://localhost:8082
      // 就用 window.location.href
      const targetUrl = `http://localhost:8082/TScoreDetail?assignmentId=${this.selectedAssignment}&courseId=${this.selectedCourseForDialog.course.id}`;
      window.location.href = targetUrl;
    },

},

  watch: {
    selectedCourse(newCourse) {
      if (newCourse?.course?.id) {
        this.fetchCourseStats(newCourse.course.id);
      }
    },
    // // 监听选中的评价组，确保切换后加载相应的评价组详情
    // 'assignmentForm.criteriagroupId'(newValue) {
    //   if (newValue) {
    //     this.viewCriteriagroupDetails(); // 当评价组选择变化时，显示详情
    //   }
    // }
  },

  mounted() {
    // 默认加载第一个课程的数据
    if (this.courses.length > 0) {
      this.fetchCourseStats(this.courses[0].course.id);
    }

    this.updateChart();
    const token = localStorage.getItem('token');
    if (token) {
        const decodedToken = jwtDecode(token);  // 解码 token
        this.loggedInUserId = decodedToken.id;  // 提取用户 ID
    }
    this.loadCriteriagroups(); // 页面创建时加载评价组
  }
};

