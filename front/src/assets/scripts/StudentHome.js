import * as echarts from 'echarts'; // 引入 ECharts
import axios from 'axios';
import FullCalendar from '@fullcalendar/vue3';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import rrulePlugin from '@fullcalendar/rrule';
import { RRule } from 'rrule' // 如果需要自己构造 RRule 对象
import { jwtDecode } from 'jwt-decode';
// import { tr } from 'element-plus/es/locale';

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
  name: 'StudentHome',
  components: { FullCalendar },

  data() {
    return {
      // 当前激活的菜单项
      activeMenu: 'StudentHome',

      // 用户信息
      user: {
        name: 'Phoebe',
        studentId: '', // 假设后端使用这个 ID 去查
        college: 'Computer Science And Technology',
        major: 'Information Science and Technology',
        avatar: '',
        gpa: 0,          // 初始 GPA
        class_id: ''
      },
      studentId:'',
      // 待完成作业
      pendingAssignments: [],

      // 通知列表
      allNotificationsDialogVisible: false,
      notifications: [
        { timestamp: "", message: "", color: "" }
       
      ],

      // 日历信息
      calendarDate: new Date(),
      calendarOptions: {
        plugins: [dayGridPlugin, interactionPlugin, rrulePlugin],
        initialView: 'dayGridMonth',
        events: []
      },
      showAssignmentDialog:false,
      showCourseDialog:false,
      courses: [],  // 存储课程列表
      selectedAssignment: null,    // 用户选择的作业ID
      selectedCourseForDialog: null, // 区分：对话框用的
      assignments: [],             // 当前课程的作业列表

    };
  },

  mounted() {
    const token = localStorage.getItem('token');
    console.log(token);
    if (token) {
        const decodedToken = jwtDecode(token);  // 解码 token
        this.user.studentId = decodedToken.id;  // 提取用户 ID
    }
    this.fetchCoursesAndScores();

    // 初始化成绩分布图表
    // this.initScoreChart();
    // 动态计算作业状态
    this.calculateAssignmentStatus();


    // this.updateChart();

  },
  created() {
    this.calendarOptions.eventContent = this.renderEventContent;
    this.fetchNotifications(); // 加载通知数据
    // this.getUserDetail();
    this.fetchPendingAssignments(); // 新增数据获取方法
    // this.fetchCourses();
  },
  methods: {
    // 处理菜单选择
    handleMenuSelect(index) {
      this.activeMenu = index;
      // 根据菜单项跳转到对应页面
      switch (index) {
        case 'StudentHome':
          this.$router.push('/StudentHome');
          break;
        case 'StudentCourse':
          this.$router.push('/StudentCourse');
          break;
        case 'StudentCalendar':
          this.$router.push('/StudentCalendar');
          break;
        case 'settings':
          this.$router.push('/StudentSetting');
          break;
        default:
          break;
      }
    },
    //获取学生信息
    async getUserDetail(studentId) {
      try {

        const response = await axios.get(`http://localhost:3000/api/getUserDetail/${studentId}`)

        // 假设返回的数据是 { id, username }
        this.user.name = response.data.username; // 或者根据实际字段设置
        this.user.studentId = response.data.id;
        this.user.class_id = response.data.class_id;
        console.log(this.user.class_id)
        this.fetchCourses(this.user.class_id)
        // 其他字段根据返回数据更新
      } catch (error) {
        console.error('获取用户信息失败:', error);
        this.$message.error('获取用户信息失败');
      }
    },

    //待完成的作业部分
    async fetchPendingAssignments() {
      try {
        const token = localStorage.getItem('token');  
        console.log(token);      
        const response = await axios.get(
          `http://localhost:3000/api/getAssignmentStatus`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        this.studentId = this.user.studentId;
        this.getUserDetail(this.studentId);
        // 获取当前日期，不包括时间部分（如果只按日期比较）
        const today = new Date();
        today.setHours(0, 0, 0, 0);  // 将时间部分置为0
        console.log(response.data.unsubmittedAssignments);

    
        // 过滤掉 start_date 在今天之后的作业，再转换数据结构
        this.pendingAssignments = response.data.unsubmittedAssignments
          .filter(item => {
            // 假设 item.start_date 是一个可以被 new Date() 解析的字符串
            const startDate = new Date(item.start_date);
            // 过滤逻辑：如果 startDate 小于或等于今天，则显示，否则不显示
            return startDate <= today;
          })
          .map(item => ({
            id: item.assignmentId,
            course: item.courseName,
            title: item.assignmentName,
            startDate: item.start_date,
            dueDate: item.due_date,
            progress: 0 // 默认进度为0（未提交）
          }));
        
        console.log(this.pendingAssignments);
        // 计算作业状态
        this.calculateAssignmentStatus();
        
      } catch (error) {
        console.error('获取作业失败:', error);
        this.$message.error('获取待完成作业数据失败');
      }
    },
    

    // 修改后的状态计算方法
    calculateAssignmentStatus() {
      const now = new Date();
      this.pendingAssignments.forEach((assignment) => {
        const dueDate = new Date(assignment.dueDate);
        const timeDiff = dueDate - now;
        const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
        // console.log("剩余天数",daysDiff);
        // 根据剩余天数设置状态
        if (daysDiff < 0) {
          assignment.status = 'exception';
          assignment.progress = 100; // 过期作业显示100%进度条
        } else if (daysDiff <= 1) {
          assignment.status = 'warning';
          assignment.progress = 80;  // 即将截止显示80%
        } else {
          // assignment.status = 'success';
          assignment.progress = Math.min( // 根据剩余天数计算进度
            Math.round((1 - daysDiff/30) * 100), 
            70
          );
        }
      });
    },

    //通知部分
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
      // console.log('true')
      this.publishDialogVisible = true;
    },

    // 打开查看全部通知弹窗
    openAllNotificationsDialog() {
      // console.log("all")
      this.allNotificationsDialogVisible = true;
    },

    //日历部分
    async fetchCourses(userId) {
      // console.log("fetchcourse")
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/course-stats', {
          headers: { Authorization: `Bearer ${token}` },
        });
        this.courses = response.data;
        if (this.courses.length > 0) {
          this.selectedCourse = this.courses[0];
          // this.fetchCourseStats(this.selectedCourse.course?.id);
          this.loadCalendarData();
        }
      } catch (error) {
        console.error('Error fetching courses', error);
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
          <div class="event-title">${event.title}</div>
          <div class="event-location">${location}</div>
        </div>
      `;
      return { html };
    },

    // 获取课程列表 & 每门课平均分，并更新图表
    async fetchCoursesAndScores() {
      try {
        // 从 localStorage 中获取 Token
        const token = localStorage.getItem('token');
    
        // 获取所有课程
        const coursesResponse = await axios.get('http://localhost:3000/api/courses', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const courses = coursesResponse.data;
    
        // 准备用于雷达图的指标和分数数组
        const indicators = [];
        const scores = [];
        let totalScore = 0; // 用于计算 GPA
        let validCourseCount = 0; // 记录有数据的课程数量
    
        for (const course of courses) {
          // 获取该课程下当前学生所有作业的总成绩
          const scoreResponse = await axios.get(
            `http://localhost:3000/api/getTotalScore?courseId=${course.id}&userId=${this.user.studentId}`,
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          );
    
          const assignmentScores = scoreResponse.data;
    
          // 检查是否有成绩数据
          if (assignmentScores && assignmentScores.length > 0) {
            const total = parseFloat(assignmentScores[0].totalScore) || 0; // 使用首个对象的 totalScore，如果是 null 或 undefined 使用 0
            scores.push(Math.round(total)); // 将平均分数添加到分数数组
            validCourseCount++;
          } else {
            scores.push(0); // 没有数据的情况下默认为 0 分
          }
    
          // 更新雷达图数据
          indicators.push({ name: course.name, max: 100 });
          totalScore += scores[scores.length - 1]; // 累加最新添加的分数
        }
    
        // 根据所有课程的平均分计算 GPA（0-5 之间）
        if (validCourseCount > 0) {
          const overallAverage = totalScore / validCourseCount;
          this.user.gpa = ((overallAverage / 100) * 5).toFixed(2);
        } else {
          this.user.gpa = 0; // 如果没有任何成绩数据，GPA 为 0
        }
    
        // 绘制雷达图
        this.initScoreChart(indicators, scores);
      } catch (error) {
        console.error('拉取课程或成绩出错：', error);
      }
    },
    

    // 初始化并设置 ECharts
    initScoreChart(indicators, scores) {
      const chartDom = document.getElementById('scoreChart');
      const myChart = echarts.init(chartDom);

      const option = {
        tooltip: {
          trigger: 'item'
        },
        radar: {
          indicator: indicators
        },
        series: [
          {
            name: '成绩分布',
            type: 'radar',
            data: [
              {
                value: scores,
                name: '我的成绩'
              }
            ]
          }
        ]
      };

      myChart.setOption(option);
    }, 
    checkAssignment(){
      this.showAssignmentDialog = true;
    },
    checkCourse(){
      this.showCourseDialog = true;
    },
    closeCourseDialog(){
      this.showCourseDialog = false;
      this.selectedCourseForDialog='';

    },
    closeAssignmentDialog(){
      this.showAssignmentDialog = false;
      this.selectedCourseForDialog='';

      this.selectedAssignment='';
    },
    // 当选择了课程后，调用接口获取该课程的作业列表
    async fetchAssignments(courseId) {
      this.selectedAssignment = '';
      console.log("选择的课程",courseId);
      try {
        // 这里会调用 /api/assignmentsDetails?courseId=xxx
        const res = await axios.get(`http://localhost:3000/api/assignmentsDetails?courseId=${courseId.course.id}`);
        // 返回的数据结构为 { success: true, assignments: [...] }
        if (res.data && res.data.success) {
          this.assignments = res.data.assignments || [];
        } else {
          this.assignments = [];
        }
      } catch (error) {
        console.error('获取作业列表失败:', error);
      }
    },
    handleGoToAssignment() {
      if (!this.selectedCourse || !this.selectedAssignment) {
        this.$message.warning('请选择课程和作业');
        return;
      }
      // 关闭对话框
      this.showScoreDialog = false;
      const targetUrl = `http://localhost:8082/StudentAssigmentsDetail/${this.selectedAssignment}?courseId=${this.selectedCourseForDialog.course.id}`;
      window.location.href = targetUrl;
    },
    handleGoToCourse() {
      if (!this.selectedCourse ) {
        this.$message.warning('请选择课程');
        return;
      }
      // 关闭对话框
      this.showScoreDialog = false;
      const targetUrl = `http://localhost:8082/StudentCourseDetail/${this.selectedCourseForDialog.course.id}`;
      window.location.href = targetUrl;
    },
    
  },
};
