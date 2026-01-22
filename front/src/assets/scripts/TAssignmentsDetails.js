import axios from 'axios';
import dayjs from 'dayjs';
import { jwtDecode } from 'jwt-decode';  // 使用命名导入

import * as echarts from 'echarts'; // 新增：引入 ECharts

export default {
  data() {
    return {
      assignmentId: this.$route.params.id,
      logDialogVisible: false,
      logs: [],
      activeMenu: 'TeacherCourse',
      submissions: [],
      filteredSubmissions: [],
      classes: [
        { value: '1', label: 'Class 1' },
        { value: '2', label: 'Class 2' },
        { value: '3', label: 'Class 3' },
        { value: '4', label: 'Class 4' },
        { value: '5', label: 'Class 5' }
      ],
      selectedClass: '',  // 班级
      selectedStatus: '',  // 状态
      gradeDialogVisible: false,  // 控制评分对话框的显示与隐藏
      isViewOnly: false,  // 是否只查看作业
      gradeForm: {
        submissionId: null,
        submissionContent: '',  // 作业内容
        score: '',  // 作业评分
        scorerId: '',  // 确保评分人 ID 正确
        comment: '' ,
        computedTotalScore: ''
      },
      assignment: {},  // 作业详情
      loggedInUserId: '',  // 当前登录用户 ID (教师 ID)
      evaluationGroups: [], // 存储从后端获取的“评价组+标准”的信息
      criteriaFeedback: {}, // 存储老师针对每个评价标准填写的内容
      viewDialogVisible: false,
      scores: [], // 存储从后端获取的评分数据
      selectedScoreType: '教师评', // 默认选中的评分类型
      selectedScore: {},
      gradingOptions: [], // 动态下拉框选项

      scoreChart: null,// 新增：存储 ECharts 实例
      engagementMetrics: 0,  // 假设从后端获取的有效阅读时长
      riskScore: 0,  // 假设从后端获取的风险评分
      scoreChart: null,  // 用于存储 ECharts 实例
    };
  },
  computed: {
    courseId() {
      return this.$route.query.courseId;
    },
    computedTotalScore() {
      let total = 0;
      let count = 0;
      for (let group of this.evaluationGroups) {
        for (let criterion of group.criteria) {
          let score = this.criteriaFeedback[group.name][criterion.name];
          if (score !== undefined && score !== null) {
            total += score;
            count++;
          }
        }
      }
      return count > 0 ? (total / count).toFixed(2) : '0.00'; // 计算平均分并保留两位小数
    }
  },
  mounted() {
    const token = localStorage.getItem("token");
    if (token) {
      const decodedToken = jwtDecode(token);  // 解码 token
      this.loggedInUserId = decodedToken.id;  // 提取用户 ID
    }

    const assignmentId = this.$route.params.id;  // 从路由获取传递的作业 ID
    this.fetchAssignmentDetails(assignmentId);   // 获取作业详情
    this.fetchSubmissions(assignmentId);         // 获取作业提交情况

    // 新增：获取分数分布并绘制图表
    this.fetchScoreDistribution();
    // 获取数据并初始化图表
    this.fetchEngagementMetrics(assignmentId);  // 获取参与度指标
    this.fetchRiskScore(assignmentId);  // 获取风险评分
    this.fetchScoreDistribution();  // 获取分数分布数据
  },
  methods: {
    handleMenuSelect(index) {
      if (index === 'TeacherCourse') {
        this.$router.push({ name: 'TeacherCourse' });
      } else if (index === 'TeacherHome') {
        this.$router.push({ name: 'TeacherHome' });
      } else if(index === 'TeacherGrading'){
        this.$router.push({ name: 'TeacherGrading' });
      } else if (index === 'settings') {
        this.$router.push({ name: 'settings' });
      } else if(index === 'TeacherCalendar') {
        this.$router.push({ name: 'TeacherCalendar' });
      }
    },


        // 获取作业参与度指标
    async fetchEngagementMetrics(assignmentId) {
      try {
        const response = await axios.get(`/api/getEngagementMetrics?assignmentId=${assignmentId}`);
        this.engagementMetrics = response.data.engagementMetrics;
      } catch (error) {
        console.error('获取参与度数据失败:', error);
      }
    },
    // 获取作业风险评分
    async fetchRiskScore(assignmentId) {
      try {
        const response = await axios.get(`/api/getRiskScore?assignmentId=${assignmentId}`);
        this.riskScore = response.data.riskScore;
      } catch (error) {
        console.error('获取风险评分失败:', error);
      }
    },
    // 获取并绘制分数分布图
    async fetchScoreDistribution() {
      try {
        const response = await axios.get(`/api/getScoreDistribution?assignmentId=${this.assignmentId}`);
        const scoreBins = response.data.scoreBins;  // 假设后端返回分数段数据
        this.initScoreChart(scoreBins);
      } catch (error) {
        console.error('获取分数分布失败:', error);
      }
    },
    // 初始化 ECharts 并绘制图表
    initScoreChart(scoreBins) {
      const chartDom = document.getElementById('scoreChart');
      const myChart = echarts.init(chartDom);

      const option = {
        tooltip: {
          trigger: 'axis',
        },
        xAxis: {
          type: 'category',
          data: Object.keys(scoreBins),
          name: '分数段',
        },
        yAxis: {
          type: 'value',
          name: '人数',
        },
        series: [
          {
            type: 'bar',
            data: Object.values(scoreBins),
          },
        ],
      };

      myChart.setOption(option);
      this.scoreChart = myChart;
    },

    // 格式化日期
    formatDate(date) {
      return dayjs(date).format("YYYY-MM-DD HH:mm");
    },

    downAssignmentFile() {
      if (this.assignment.attachments && this.assignment.attachments.length > 0) {
        const file = this.assignment.attachments[0];
        const fileUrl = file.url.startsWith('http') ? file.url : `http://localhost:3000/uploads/${file.name}`;
        
        const link = document.createElement("a");
        link.href = fileUrl;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        this.$message.error('没有附件可供下载！');
      }
    },

    // 下载学生提交的作业文件
    downloadFile(fileUrl) {
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = fileUrl.split("/").pop(); // 取文件名
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },

    /** 获取作业详情 */
    async fetchAssignmentDetails(assignmentId) {
      try {
        const response = await axios.get(`/api/submissions/${assignmentId}`);
        this.assignment = response.data.assignment;
        this.gradingOptions = this.assignment.grading_methods;
        if (!this.gradingOptions.includes("教师评")) {
          this.gradingOptions.push("教师评");
        }
        this.fetchEvaluationGroups();
      } catch (error) {
        console.error('获取作业详情失败:', error);
      }
    },

    /** 获取并解析评价组数据 */
    fetchEvaluationGroups() {
      fetch(`http://localhost:3000/api/getCriteria?group_id=${this.assignment.criteriagroup_id}`)
        .then(response => response.json())
        .then(data => {
          this.evaluationGroups = data.map(group => ({
            name: group.title,
            description: group.description,
            criteria: group.criteria.map(c => ({
              name: c.name,
              details: c.description
            }))
          }));

          this.criteriaFeedback = {}; // 初始化
          this.evaluationGroups.forEach(group => {
            if (!this.criteriaFeedback[group.name]) {
              this.criteriaFeedback[group.name] = {}; // 初始化每个评价组的反馈对象
            }
            group.criteria.forEach(criterion => {
              if (!this.criteriaFeedback[group.name][criterion.name]) {
                this.criteriaFeedback[group.name][criterion.name] = ''; // 初始化每个标准的反馈
              }
            });
          });
        })
        .catch(error => {
          console.error("获取标准组数据失败", error);
        });
    },

    /** 获取作业提交情况 */
    async fetchSubmissions(assignmentId) {
      try {
        const response = await axios.get(`/api/submissions/${assignmentId}`, {
          params: {
            className: this.selectedClass,
            status: this.selectedStatus
          }
        });
        console.log('Fetched submissions:', response.data.submissions);

        this.submissions = response.data.submissions || [];
        this.filterSubmissions();
      } catch (error) {
        console.error('获取作业提交数据失败:', error);
      }
    },

    /** 筛选作业提交数据 */
    filterSubmissions() {
      this.filteredSubmissions = this.submissions.filter(item => {
        const submissionStatus = item.status || 'UnGraded';  // 默认状态为 '未评分'
        const classMatch = this.selectedClass ? item.User.class_id == this.selectedClass : true;
        let statusMatch = false;

        if (this.selectedStatus === '' || this.selectedStatus === 'All') {
          statusMatch = true;
        } else if (this.selectedStatus === 'Graded') {
          statusMatch = submissionStatus === 'Graded';
        } else if (this.selectedStatus === 'UnGraded') {
          statusMatch = submissionStatus === 'UnGraded';
        }

        return classMatch && statusMatch;
      });
    },

    /** 打开评分对话框 */
    openGradeDialog(row) {
      this.gradeForm.submissionId = row.student_id;
      this.gradeForm.submissionContent = row.content || '暂无内容';
      this.gradeForm.score = row.score || '';
      this.gradeForm.comment = row.comment || '';
      this.gradeForm.scorerId = this.loggedInUserId;
      this.isViewOnly = false;
      this.gradeDialogVisible = true;
    },
    openLogDialog(row) {
      console.log(row)
      this.gradeForm.submissionId = row.student_id;
      this.logDialogVisible = true;
      this.fetchLogActions(this.gradeForm.submissionId, this.assignmentId);
    },

    /** 打开查看作业对话框 */
    openViewDialog(row) {
      this.$router.push({
        name: 'TCheckGrade', // 你的路由名称
        query: {
          assignmentId: row.assignment_id,
          studentId: row.student_id,
          courseId: this.$route.query.courseId
        }
      });
    },

    /**查看分数表 */
    getDetailScore(){
      this.$router.push({
        name: 'TScoreDetail', // 你的路由名称
        query: {
          assignmentId: this.$route.params.id,
          // studentId: row.student_id,
          courseId: this.$route.query.courseId
        }
      });
    }, 

    /** 提交评分 */
    async submitGrade() {
      if (!this.gradeForm.scorerId) {
        this.$message.error('评分人未登录，请重新登录！');
        return;
      }
      try {
        const response = await axios.post('/api/submitGrade', {
          assignmentId: this.assignment.id,
          userId: this.gradeForm.submissionId,
          scorerId: this.gradeForm.scorerId,
          scoreType: 'teacher',
          score: this.computedTotalScore,
          comment: this.gradeForm.comment,
          criteriaFeedback: this.criteriaFeedback
        });
  
        if (response.data.message) {
          this.gradeDialogVisible = false;
          this.$message.success(' Grade submitted successfully!');
          this.fetchSubmissions(this.assignment.id);
        } else {
          throw new Error('Failed to submit grade');
        }
      } catch (error) {
        console.error('Failed to submit the grade:', error);
        this.$message.error(' Failed to submit the grade. Please try again later!');
      }
    },

    /** 
     * 新增方法：获取所有评分数据并分桶统计，然后初始化 ECharts 绘制分数分布图 
     */
    async fetchScoreDistribution() {
      try {
        // 向后端接口获取数据，如 /api/getTotalScore?assignmentId=1
        const { data } = await axios.get(`http://localhost:3000/api/getTotalScore?assignmentId=${this.assignmentId}`);

        // 如果后端仅在没传 userId 时才返回数组，这里要判断 data 是否是数组
        if (!Array.isArray(data)) {
          // 说明返回的可能是 {error, message} 等等
          console.warn('未获取到有效的分数数据:', data);
          return;
        }

        // 统计分数段：<60, 60-69, 70-79, 80-89, 90-100
        const scoreBins = {
          '<60': 0,
          '60-69': 0,
          '70-79': 0,
          '80-89': 0,
          '90-100': 0
        };

        data.forEach(item => {
          // 将字符串形式的总分转换为数字
          const score = parseFloat(item.total_score);
          if (isNaN(score)) return; // 如果无效就忽略

          if (score < 60) {
            scoreBins['<60']++;
          } else if (score < 70) {
            scoreBins['60-69']++;
          } else if (score < 80) {
            scoreBins['70-79']++;
          } else if (score < 90) {
            scoreBins['80-89']++;
          } else {
            scoreBins['90-100']++;
          }
        });

        // 拟定一个初始化图表的方法
        this.initScoreChart(scoreBins);
      } catch (error) {
        console.error('获取分数分布失败:', error);
      }
    },

    /** 
     * 新增方法：初始化 ECharts 并在容器中绘制数据 
     * @param {Object} scoreBins 分数段统计结果
     */
    initScoreChart(scoreBins) {
      // 获取 DOM 容器
      const chartDom = document.getElementById('scoreChart');
      if (!chartDom) return;

      // 初始化 ECharts 实例
      const myChart = echarts.init(chartDom);

      // ECharts 配置项
      const option = {
        tooltip: {
          trigger: 'axis',
        },
        xAxis: {
          type: 'category',
          data: Object.keys(scoreBins), // 类目轴
          name: '分数段'
        },
        yAxis: {
          type: 'value',
          name: '人数'
        },
        series: [
          {
            type: 'bar',
            data: Object.values(scoreBins)
          }
        ]
      };

      // 设置配置项并渲染
      myChart.setOption(option);
      this.scoreChart = myChart; // 保存实例，如需后续操作可以使用
    },
    async fetchLogActions(userId, assignmentId) {
      try {
        const response = await axios.get(`/api/getLogActions/${userId}/${assignmentId}`);
        this.logs = response.data.data;
        console.log(this.logs);
      } catch (error) {
        console.error('获取日志数据失败:', error);
      }
    },


  },
  watch: {
    selectedClass() {
      this.filterSubmissions();
    },
    selectedStatus() {
      this.filterSubmissions();
    },
    selectedScoreType(newVal) {
      this.handleScoreTypeChange();
    }
  }
};