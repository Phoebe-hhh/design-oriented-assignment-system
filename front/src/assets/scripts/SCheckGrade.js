import axios from 'axios'
import dayjs from 'dayjs'
import { jwtDecode } from 'jwt-decode';  // 使用命名导入

export default {
  name: 'TCheckGrade',
  data() {
    return {
      assignment: {},             // 作业信息
      studentSubmission: null,    // 学生提交记录
      scores: [],                 // 评分数据
      gradingOptions: [],         // 后端返回的评分方式(至少含"教师评")
      evaluationMethods: ['teacher', 'self', 'peer'], // 固定三种评价
      assignmentId: this.$route.query.assignmentId || null,
      studentId: 
      
      this.$route.query.studentId || null,
      loggedInUserId: null,
      criteriaDetailsVisible: false,
      criteriaDetails: '',        // 评分标准说明HTML
      logs: [],                 // 日志数据
      totalScoreData: null, 

    }
  },
  created() {
    // 如果使用 token
    const token = localStorage.getItem('token')
    if (token) {
      const decodedToken = jwtDecode(token)
      this.loggedInUserId = decodedToken.id
    }
  },
  mounted() {
    // 获取作业 & 学生提交
    this.fetchAssignmentAndSubmission()
    // 获取评分数据
    this.fetchScores()
    // 获取日志数据
    this.fetchLogs();
    this.fetchTotalScore()

  },
  methods: {

    async fetchTotalScore() {
      if (!this.assignmentId || !this.studentId) {
        console.warn('fetchTotalScore 缺少 assignmentId 或 studentId')
        return
      }
      try {
        const response = await axios.get('http://localhost:3000/api/getTotalScore', {
          params: {
            assignmentId: this.assignmentId,
            userId: this.studentId
          }
        })
        console.log(response);
        if (response.data) {
          this.assignment.score = response.data.totalScore;
        } else {
          this.assignment.score = '-'
        }
        console.log(this.assignment.score);
      } catch (error) {
        console.error('获取总分失败:', error)
        this.assignment.score = '-'
        this.$message.error('获取总分时发生错误')
      }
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
    logout() {
      localStorage.removeItem('token')
      this.$router.push({ name: 'Login' })
    },
    downloadFile(fileUrl) {
      const link = document.createElement('a')
      link.href = fileUrl
      link.download = fileUrl.split('/').pop() // 根据 URL 提取文件名
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    },
    formatDate(date) {
      if (!date) return ''
      return dayjs(date).format('YYYY-MM-DD HH:mm')
    },
    /** 获取作业 & 学生提交 */
    async fetchAssignmentAndSubmission() {
      if (!this.assignmentId) {
        console.error('缺少 assignmentId 参数')
        return
      }
      try {
        const response = await axios.get(`/api/submissions/${this.assignmentId}`)
        if (!response.data.assignment) {
          this.$message.error('未获取到作业信息')
          return
        }
        this.assignment = {
          ...response.data.assignment,
          score: this.assignment.score || '-',  // 保留已设置的 score
        }        
        //加载评价组
        const criteriaGroupId = this.assignment.criteriagroup_id
        const criteriaResponse = await axios.get(
          `http://localhost:3000/api/getCriteria?group_id=${criteriaGroupId}`
        )
        const criteriaDetails = criteriaResponse.data
        this.criteriaDetails = this.formatCriteriaDetails(criteriaDetails)

        // 后端返回的 grading_methods 数组
        let rawMethods = Array.isArray(this.assignment.grading_methods)
          ? this.assignment.grading_methods
          : []
        // 如果后端没返回"Teacher-assessment"，可强行 push
        console.log("作业详情",this.assignment.grading_methods)
        if (!rawMethods.includes('teacher')) {
          rawMethods.push('Teacher-assessment')
        }
        this.gradingOptions = rawMethods

        // 如果需要某个学生提交记录
        if (response.data.submissions && this.studentId) {
          let sub = response.data.submissions.find(
            s => s.student_id == this.studentId
          )
          this.studentSubmission = sub || null
        } else if (response.data.submissions && response.data.submissions.length > 0) {
          this.studentSubmission = response.data.submissions[0]
        }
      } catch (error) {
        console.error('获取作业或提交记录失败:', error)
        this.$message.error('获取作业详情失败')
      }
    },
    formatCriteriaDetails(criteriaDetails) {
      return criteriaDetails
        .map(group => {
          return `<div>
                    <h3>${group.title}</h3>
                    <p>${group.description}</p>
                    ${group.criteria
                      .map(
                        criterion => `
                        <div>
                          <strong>${criterion.name}</strong>: ${criterion.description}
                        </div>`
                      )
                      .join('')}
                  </div>`
        })
        .join('')
    },
    toggleCriteriaDetails() {
      this.criteriaDetailsVisible = !this.criteriaDetailsVisible
      if (this.criteriaDetailsVisible && !this.criteriaDetails) {
        this.fetchCriteriaDetails()
      }
    },
    /** 获取评分数据 */
    async fetchScores() {
      if (!this.assignmentId || !this.studentId) {
        console.warn('fetchScores时缺少assignmentId或studentId')
        return
      }
      try {
        const response = await axios.get('http://localhost:3000/api/getScores', {
          params: {
            studentId: this.studentId,
            assignmentId: this.assignmentId
          }
        })
        if (response.data.success) {
          this.scores = response.data.data
        } else {
          this.$message.error('未找到评分数据')
        }
      } catch (error) {
        console.error('获取评分数据失败:', error)
        this.$message.error('获取评分数据时发生错误')
      }
    },
    /** 获取某种评分方式对应的评分数组 */
    scoresOf(method) {
      return this.scores.filter(item => item.score_type === method)
    },

    /** 获取日志 */
    async fetchLogs() {
      try {
        const response = await axios.get(
          `/api/getLogActions/${this.studentId}/${this.assignmentId}`
        )
        this.logs = response.data.data || []
      } catch (error) {
        console.error('获取日志失败:', error)
      }
    },
    /** 点击“修改” 示例 */
    onEditLog(item) {
      console.log('修改日志：', item)
    },
    viewAllLogs() {
      console.log('查看全部日志')
    }
  }
}