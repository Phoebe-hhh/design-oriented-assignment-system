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
  name: 'StudentCalendar',
  components: { FullCalendar },

  data() {
    return {
      // 当前激活的菜单项
      activeMenu: 'StudentCalendar',

      // 用户信息
      user: {
        name: '张三',
        studentId: '',
        college: '计算机学院',
        major: '软件工程',
        avatar: '',
        gpa: 3.8,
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
    };
  },

  mounted() {

  },
  created() {
    this.calendarOptions.eventContent = this.renderEventContent;
    const token = localStorage.getItem('token');
    console.log(token);
    if (token) {
        const decodedToken = jwtDecode(token);  // 解码 token
        this.user.studentId = decodedToken.id;  // 提取用户 ID
    }
    this.getUserDetail( this.user.studentId);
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
        this.fetchCourses(this.user.class_id)
        // 其他字段根据返回数据更新
      } catch (error) {
        console.error('获取用户信息失败:', error);
        this.$message.error('获取用户信息失败');
      }
    },

    //日历部分
    async fetchCourses(userId) {
      console.log("fetchcourse")
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/course-stats', {
          headers: { Authorization: `Bearer ${token}` },
        });
        this.courses = response.data;
        if (this.courses.length > 0) {
          this.selectedCourse = this.courses[0];
          // this.fetchCourseStats(this.selectedCourse.course?.id);
          this.loadCalendarData(userId);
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
          <div class="event-title">${event.title} (${classId})</div>
          <div class="event-location">${location}</div>
        </div>
      `;
      return { html };
    },

    // 初始化成绩分布图表
    initScoreChart() {
      const chartDom = document.getElementById('scoreChart');
      const myChart = echarts.init(chartDom);

      const option = {
        tooltip: {
          trigger: 'item',
        },
        radar: {
          indicator: [
            { name: '数据结构', max: 100 },
            { name: '操作系统', max: 100 },
            { name: '计算机网络', max: 100 },
            { name: '数据库原理', max: 100 },
            { name: '软件工程', max: 100 },
          ],
        },
        series: [
          {
            name: '成绩分布',
            type: 'radar',
            data: [
              {
                value: [85, 90, 78, 88, 82],
                name: '我的成绩',
              },
            ],
          },
        ],
      };

      myChart.setOption(option);
    },
  },
};
