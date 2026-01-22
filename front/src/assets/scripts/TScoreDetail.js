import axios from 'axios';
import dayjs from 'dayjs';
// 如果真的需要 jwtDecode，请确保你的依赖正确导入；此处省略或更正后可用
// import jwtDecode from 'jwt-decode';

export default {
  data() {
    return {
      assignmentId: this.$route.query.assignmentId || null,
      assignment: null,           // 用来存储该作业详情
      gradingMethods: [],         // 存储 grading_methods 数组
      scores: [],
      search: '',
      sortOptions: { prop: 'total_score', order: 'descending' },
      statusFilters: [
        { text: 'All', value: 'all' },
        { text: 'Completed', value: 'completed' },
        { text: 'Pending', value: 'pending' },
      ],
    };
  },
  computed: {
    filteredScores() {
      return this.scores
        .filter(data => {
          // 用户名
          const userNameMatch = data.user_name
            ? data.user_name.toLowerCase().includes(this.search.toLowerCase())
            : false;
          // 总分
          const totalScoreMatch = data.total_score
            ? data.total_score.toString().includes(this.search)
            : false;
          // 班级
          const classNameMatch = data.class_name
            ? data.class_name.toString().includes(this.search)
            : false;

          // 根据以上条件任意满足即可
          return userNameMatch || totalScoreMatch || classNameMatch;
        })
        .sort((a, b) => {
          const order = this.sortOptions.order === 'ascending' ? 1 : -1;
          return (a[this.sortOptions.prop] > b[this.sortOptions.prop] ? 1 : -1) * order;
        });
    },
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
    // 获取该作业的所有成绩
    async fetchScores() {
      try {
        const response = await axios.get(`http://localhost:3000/api/getTotalScore?assignmentId=${this.assignmentId}`);
        const scores = response.data;
        const userDetailsRequests = scores.map(score =>
          axios.get(`http://localhost:3000/api/getUserDetail/${score.user_id}`).then(res => {
            // 假设返回的数据里包含 username、class_id 等字段
            score.user_name = res.data.username;
            score.class_name = res.data.class_id;
            return score;
          })
        );
        this.scores = await Promise.all(userDetailsRequests);
      } catch (error) {
        console.error('Error fetching scores:', error);
      }
    },

    // 获取作业的详细信息（从而确定作业采用了哪些评分方式）
    async fetchAssignmentDetails() {
      try {
        const { data } = await axios.get(`http://localhost:3000/api/assignmentsDetails?assignmentId=${this.assignmentId}`);
        if (data.success && data.assignment) {
          this.assignment = data.assignment;
          // grading_methods 是一个数组，比如 ["互评", "自评"] 等
          this.gradingMethods = this.assignment.grading_methods || [];
        }
      } catch (error) {
        console.error('Error fetching assignment details:', error);
      }
    },

    handleSortChange({ prop, order }) {
      this.sortOptions = { prop, order };
    },

    formatScore(row, column, value) {
      return row.status === 'pending' ? '0' : `${value}`;
    },

    filterStatus(value, row) {
      return value === 'all' ? true : row.status === value;
    },

    logout() {
      // 此处自行实现退出登录逻辑
      console.log('用户已退出登录');
    },
  },
  async mounted() {
    await Promise.all([
      this.fetchScores(),
      this.fetchAssignmentDetails(),
    ]);
  },
};