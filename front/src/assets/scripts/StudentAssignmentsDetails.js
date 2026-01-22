import axios from 'axios';
import dayjs from 'dayjs';
import { CommonProps, messageConfig } from 'element-plus';
import { jwtDecode } from 'jwt-decode';  // 使用命名导入
import { ElMessage } from 'element-plus';

// ===== 行为日志统一上报函数（目标B核心）=====
function sendBehaviorLog(ctx, eventType, eventData = {}) {
  // 关键字段是否齐全
  if (!ctx.loggedInUserId || !ctx.assignmentId) return;

  axios.post('http://localhost:3000/api/behavior/behavior', {
    userId: ctx.loggedInUserId,
    courseId: ctx.$route.query.courseId,
    assignmentId: ctx.assignmentId,
    eventType,
    eventData
  }).catch(() => {
    // 行为日志失败不影响正常功能
  });
}


export default {
  data() {
    return {
      assignmentId: this.$route.params.id,
      assignment: {},
      submissions: [],
      peerSubmissions: [],  // 互评数据
      selfSubmission: null, // 自评数据
      peerStudents: [],     // 需要互评的学生列表
      submissionData: {
        content: '',
      },
      isAssignmentDue: false, // 作业是否已截止
      showPeerReview: false, // 是否需要互评
      showSelfReview: false, // 是否需要自评
      activeMenu: 'StudentCourse',
      allNotificationsDialogVisible: false,
      loggedInUserId: '',  // 当前登录用户 ID (教师 ID)
      logs:  
      [
        { text: "", time: "",color: "" },
      ],
      logData: {
        text: '',
      },
      newLogData: {
        text: '',  // 用于提交新日志
      },
      isEditing: [],  // 控制每条日志是否处于编辑状态

      fileList: [],
      submitted: false,
      uploadUrl: '/api/upload', // 文件上传的 URL
      gradeDialogVisible:false,
      gradeForm: {
        submissionId: null,
        submissionContent: '',  // 作业内容
        computedTotalScore: '',  // 作业评分
        scorerId: '',  // 确保评分人 ID 正确
        comment: ''  // 作业评语
      },
      assignmentForm: {
        title: '',
        content: '',
        files:[]
      },
      scores: [],
      evaluationGroups: [],
      criteriaFeedback: {},
      viewDialogVisible:false,
      peerStudentId:"",
      scoreType: '',
      criteriaDetails: '',
      criteriaDetailsVisible:false,
      criteriaGroups: [],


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
          // 获取当前标准的分数，并保证它在 0 到 100 的范围内
          let score = this.criteriaFeedback[group.name][criterion.name];
          // 如果评分为空或无效，则跳过
          if (score === undefined || score === null) continue;
          // 确保分数在 0 到 100 的范围内
          score = Math.min(Math.max(score, 0), 100);
          total += score;
          count++;
        }
      }
      // 如果至少有一个评分，计算平均分并保留两位小数，否则返回 '0.00'
      return count > 0 ? (total / count).toFixed(2) : '0.00';
    },
    isAssignmentDue() {
      const now = new Date();
      const dueDate = new Date(this.assignment.due_date);
      return now >= dueDate;
    }
    
  },  
  mounted() {
     console.log('[Behavior] mounted');
    const token = localStorage.getItem("token");
    if (token) {
      const decodedToken = jwtDecode(token);  // 解码 token
      this.loggedInUserId = decodedToken.id;  // 提取用户 ID
    }
    const assignmentId = this.$route.params.id;  // 从路由获取传递的作业 ID
    this.fetchAssignmentDetails(assignmentId);  // 获取作业详情
    this.fetchSubmissions(assignmentId);  // 获取作业提交情况
    const userId = this.loggedInUserId; // 从 token 中提取用户ID
    this.fetchLogActions(userId, assignmentId);  // 获取日志数据
    // ===== 行为日志：进入作业详情页 =====
    this.__enterTime = Date.now();
    sendBehaviorLog(this, 'enter_assignment');

    // ===== 行为日志：每 30 秒记录一次停留 =====
    this.__stayTimer = setInterval(() => {
      sendBehaviorLog(this, 'stay_assignment', {
        duration: 30
      });
    }, 30000);

    // ===== 页面切走 / 回来（防挂机）=====
    document.addEventListener('visibilitychange', this.__handleVisibility);
 
  },

  methods: {
    Detail() {
      this.$router.push({
        name: 'SCheckGrade',    // 你的路由名称
        query: {
          assignmentId: this.assignment.id, // 传递作业ID
          studentId: this.loggedInUserId,
          courseId: this.$route.query.courseId // 传递课程ID

        }
      })      

    },
    
    __handleVisibility() {
      if (document.hidden) {
        sendBehaviorLog(this, 'page_blur');
      } else {
        sendBehaviorLog(this, 'page_focus');
      }
    },

    async fetchScores(assignmentId) {
      try {
        const response = await axios.get('http://localhost:3000/api/getTotalScore', {
          params: { assignmentId: assignmentId, userId: this.loggedInUserId }
        });
        console.log("totalscore",response)
    
        if (response && response.data && response.data.totalScore !== undefined) {
          // 如果接口返回了总分，存储它
            this.assignment.score = response.data.totalScore;
            console.log("this.assignment.score",this.assignment.score);

        } else {
          this.assignment.score = '-';
        }
        // 强制更新视图
        this.$forceUpdate();
      } catch (error) {
        console.error("获取分数失败:", error);
        ElMessage.error("获取分数失败");
      }
    },   

    //
    sendBehaviorData(eventType, eventData = {}) {
      // 打印行为数据，检查数据是否完整
      console.log('发送的行为数据:', {
        userId: this.userId,
        courseId: this.courseId,
        assignmentId: this.assignmentId,
        eventType: eventType,
        eventData: eventData,
      });

      axios.post('/api/behavior/behavior', {
          userId: this.userId,
          courseId: this.courseId,
          assignmentId: this.assignmentId,
          eventType: eventType,
          eventData: eventData,
        })
        .then(response => {
          console.log('行为数据已保存', response.data);
        })
        .catch(error => {
          // 打印错误信息
          console.error('保存行为数据时发生错误:', error.response.data);
          this.$message.error(`保存行为数据失败: ${error.response.data.message}`);
        });

      },
    
    /** 打开评分对话框 */
    openGradeDialog(row) {
      sendBehaviorLog(this, 'open_grading_dialog', {
        targetStudentId: row.student_id
      });
      // this.criteriaFeedback = {};  // 清空评分反馈
      this.resetCriteriaFeedback(); // 重置评分数据
      this.gradeForm.submissionId = row.student_id;
      this.gradeForm.submissionContent = row.content || '暂无内容';
      this.gradeForm.score = row.score || '';
      this.gradeForm.comment = row.comment || '';
      
      this.gradeForm.scorerId = this.loggedInUserId;

      this.isViewOnly = false;
      this.gradeDialogVisible = true;
    },

    openViewDialog(row, scoreType) {
      this.scoreType = scoreType;  // 设置评分类型（自评或互评）
      this.gradeForm.submissionContent = row.content;  // 作业内容
      this.gradeForm.comment = row.comment || '';  // 评语
      this.computedTotalScore = row.score || '0.00';  // 总分
      // 根据评分类型获取评分数据
      if(this.scoreType === 'Self-assessment'){
        this.fetchScoreDataSelf(scoreType);
      }else{
        this.fetchScoreDataPeer(scoreType);
      }
      // 打开对话框
      this.viewDialogVisible = true;
    },
    resetCriteriaFeedback() {
      // 深度重置criteriaFeedback结构
      this.evaluationGroups.forEach(group => {
        this.criteriaFeedback[group.name] = {};
        group.criteria.forEach(criterion => {
          this.criteriaFeedback[group.name][criterion.name] = 0;
        });
      });
    },

    // 根据评分类型获取评分数据
    // 获取互评数据
    async fetchScoreDataPeer(scoreType) {
      try {
        const response = await axios.get('http://localhost:3000/api/getScores', {
          params: {
            studentId: this.peerStudentId, 
            assignmentId: this.assignmentId,
          },
        });

        const scoreData = response.data.data.filter(item => item.score_type === scoreType);
        if (scoreData.length > 0) {
          this.gradeForm.comment = scoreData[0].comment || '';
          this.computedTotalScore = scoreData[0].score || '0.00';

          // 确保 criteriaFeedback 正确初始化
          this.criteriaFeedback = {};
          this.evaluationGroups.forEach(group => {
            if (!this.criteriaFeedback[group.name]) {
              this.criteriaFeedback[group.name] = {};
            }
            group.criteria.forEach(criterion => {
              if (!this.criteriaFeedback[group.name][criterion.name]) {
                this.criteriaFeedback[group.name][criterion.name] = 0; // 默认为 0 分
              }
            });
          });

          this.criteriaFeedback = scoreData[0].criteria_feedback || {}; // 更新评分反馈
        }
      } catch (error) {
        console.error('获取评分数据失败:', error);
      }
    },
    // 获取自评数据
    async fetchScoreDataSelf(scoreType) {
      try {
        const response = await axios.get('http://localhost:3000/api/getScores', {
          params: {
            studentId: this.loggedInUserId, 
            assignmentId: this.assignmentId,
          },
        });
        const scoreData = response.data.data.filter(item => item.score_type === scoreType);
        if (scoreData.length > 0) {
          this.gradeForm.comment = scoreData[0].comment || '';
          this.computedTotalScore = scoreData[0].score || '0.00';

          // 确保 criteriaFeedback 正确初始化
          this.criteriaFeedback = {};
          this.evaluationGroups.forEach(group => {
            if (!this.criteriaFeedback[group.name]) {
              this.criteriaFeedback[group.name] = {};
            }
            group.criteria.forEach(criterion => {
              if (!this.criteriaFeedback[group.name][criterion.name]) {
                this.criteriaFeedback[group.name][criterion.name] = 0; // 默认为 0 分
              }
            });
          });

          this.criteriaFeedback = scoreData[0].criteria_feedback || {}; // 更新评分反馈
        }
      } catch (error) {
        console.error('获取评分数据失败:', error);
      }
    },


    /** 提交评分 */
    async submitGrade() {
      if (!this.gradeForm.scorerId) {
        this.$message.error('评分人未登录，请重新登录！');
        return;
      }

      if(this.gradeForm.submissionId ==this.gradeForm.scorerId){
        try {
          await axios.post('/api/submitGrade', {
            assignmentId: this.assignment.id,
            userId: this.gradeForm.submissionId,
            scorerId: this.gradeForm.scorerId,
            scoreType: 'self',
            score: this.computedTotalScore,
            comment: this.gradeForm.comment,
            criteriaFeedback: this.criteriaFeedback
          });
  
          this.gradeDialogVisible = false;
          this.fetchSubmissions(this.assignment.id);
          this.$message.success('评分提交成功！');
        } catch (error) {
          this.$message.error('提交评分失败，请稍后重试！');
        }
      }else{
        try {
          await axios.post('/api/submitGrade', {
            assignmentId: this.assignment.id,
            userId: this.gradeForm.submissionId,
            scorerId: this.gradeForm.scorerId,
            scoreType: 'Peer-assessment',
            score: this.computedTotalScore,
            comment: this.gradeForm.comment,
            criteriaFeedback: this.criteriaFeedback

          });
  
          this.gradeDialogVisible = false;
          this.fetchSubmissions(this.assignment.id);
          this.$message.success('Grade submitted successfully!');
        } catch (error) {
          this.$message.error('Failed to submit the grade. Please try again later!');
        }
      }
      
    },
    //评价组数据
    // formatCriteriaDetails(criteriaDetails) {
    //   return criteriaDetails
    //     .map(group => {
    //       return `<div>
    //                 <h3>${group.title}</h3>
    //                 <p>${group.description}</p>
    //                 ${group.criteria
    //                   .map(
    //                     criterion => `
    //                     <div>
    //                       <strong>${criterion.name}</strong>: ${criterion.description}
    //                     </div>`
    //                   )
    //                   .join('')}
    //               </div>`
    //     })
    //     .join('')
    // },
    toggleCriteriaDetails() {
      this.criteriaDetailsVisible = !this.criteriaDetailsVisible
      console.log("评价组",this.evaluationGroups)
      if (this.criteriaDetailsVisible && (!this.evaluationGroups || this.evaluationGroups.length === 0)) {
        this.fetchCriteriaDetails()
      }
    },

    // async fetchCriteriaDetails() {
    //   // 假设后端返回就是：[{ title, description, criteria:[{name, description}]}]
    //   const res = await axios.get(/* 你的接口 */)
    //   this.evaluationGroups = res.data || []
    // },

    //作业提交数据
    // 获取作业详情，包括作业截止日期和评分方式
    async fetchAssignmentDetails(assignmentId) {
      try {
        const response = await axios.get(`/api/submissions/${assignmentId}`);
        this.assignment = response.data.assignment;
        console.log("assignment",this.assignment)

        //加载评价组
        const criteriaGroupId = this.assignment.criteriagroup_id;
        const criteriaResponse = await axios.get(
          `http://localhost:3000/api/getCriteria?group_id=${criteriaGroupId}`
        )
        const criteriaDetails = criteriaResponse.data
        // this.criteriaDetails = this.formatCriteriaDetails(criteriaDetails);


        this.fetchScores(assignmentId);
        const currentDate = new Date();
        const dueDate = new Date(this.assignment.due_date);
        this.isAssignmentDue = currentDate >= dueDate;  // 判断作业是否已截止
        this.fetchEvaluationGroups();
        console.log(this.assignment.grading_methods)
        if (Array.isArray(this.assignment.grading_methods)) {
          this.showPeerReview = this.assignment.grading_methods.includes('peer');
          this.showSelfReview = this.assignment.grading_methods.includes('self');
        }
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
              details: c.description,
            }))
          }));

          this.criteriaFeedback = {}; // 初始化
          this.evaluationGroups.forEach(group => {
            if (!this.criteriaFeedback[group.name]) {
              this.criteriaFeedback[group.name] = {}; // 正确初始化每个评价组的反馈对象
            }
            group.criteria.forEach(criterion => {
              if (!this.criteriaFeedback[group.name][criterion.name]) {
                this.criteriaFeedback[group.name][criterion.name] = ''; // 正确初始化每个标准的反馈
              }
            });
          });
        })
        .catch(error => {
          console.error("获取标准组数据失败", error);
        });
    },

    /** 获取作业提交数据 */
    // 修改后的获取提交数据方法
    async fetchSubmissions(assignmentId) {
      try {
        const response = await axios.get(`/api/submissionsStu/${assignmentId}`);
        const allSubmissions = response.data.submissions || [];

        console.log("allsubmissions",allSubmissions)

        // 获取当前用户自己的提交（用于自评）
        this.selfSubmission = allSubmissions.find(sub => sub.student_id === this.loggedInUserId);
        
        // 获取需要互评的学生ID（当前用户ID+1）
        this.peerStudentId = this.loggedInUserId + 1;
        
        // 获取互评学生的提交
        let peerSubmission = allSubmissions.find(sub => sub.student_id === this.peerStudentId);
        
        const submissions = response.data.submissions || [];
        const currentSubmission = submissions.find(submission => submission.student_id === this.loggedInUserId);
        // console.log("currentsubmission",currentSubmission);
        if (currentSubmission) {
          this.assignmentForm.content = currentSubmission.content;
          // console.log(this.submissionData.content)
          // console.log(currentSubmission.attachments)
          this.assignmentForm.files = currentSubmission.attachments
          // this.assignmentForm.files = currentSubmission.attachments ? JSON.parse(currentSubmission.attachments) : [];
          // this.submitted = true;
        }       
         // 如果互评学生未提交，创建基本信息
        if (!peerSubmission) {
          try {
            // 获取学生信息
            const userResponse = await axios.get(`/api/getUserDetail/${this.peerStudentId}`);
            peerSubmission = {
              student_id: this.peerStudentId,
              User: userResponse.data,
              submission_date: null,
              content: null,
              peerReviewStatus: 'Ungraded'
            };
          } catch (error) {
            console.error('获取学生信息失败:', error);
            peerSubmission = {
              student_id: this.peerStudentId,
              User: { username: '未知学生' },
              submission_date: null,
              content: null,
              peerReviewStatus: 'Ungraded'
            };
          }
        }
        
        this.peerSubmissions = [peerSubmission];
      } catch (error) {
        console.error('获取作业提交数据失败:', error);
      }
    },
    
    async fetchUserDetail(studentId) {
      try {
        const response = await axios.get(`/api/getUserDetail/${studentId}`);
        // 更新提交记录中的用户信息
        const userDetail = response.data;
        this.submissions.forEach(submission => {
          if (submission.student_id === studentId) {
            submission.User = userDetail;  // 添加或更新用户信息
          }
          // console.log(submission.User);
        });
      } catch (error) {
        console.error('获取用户信息失败:', error);
      }
    },

    // 下载作业文件
    downloadFile(fileUrl) {
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = fileUrl.split("/").pop(); // 取文件名
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },

    // 下载作业文件
    downloadFile() {
      // 假设文件 URL 可从 fileList 获取
      if (this.fileList.length > 0) {
        const fileUrl = this.fileList[0].url;
        window.location.href = fileUrl;
      }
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
        this.$message.error('There is no attachment available for download!');
      }
    },   
      /** 下载学生作业文件 */
      downloadStuFiles(row) {
        try {
          // 如果 attachments 是字符串，先将其解析为数组
          const fileUrls = Array.isArray(row.attachments) ? row.attachments : JSON.parse(row.attachments);
          
          // 打印文件 URLs，检查是否正确
          console.log(fileUrls);
      
          // 确保附件存在
          if (fileUrls && fileUrls.length > 0) {
            // 获取文件的 URL，这里假设你想下载第一个文件
            const fileUrl = fileUrls[0].url;  // 获取文件的 URL
      
            if (fileUrl) {
              // 创建一个链接元素用于下载
              const link = document.createElement("a");
              link.href = fileUrl;
              link.download = fileUrls[0].name || fileUrl.split("/").pop();  // 使用文件名或 URL 的最后一部分作为下载文件的名称
      
              // 将链接添加到 DOM 中，触发点击事件进行下载
              document.body.appendChild(link);
              link.click();
              
              // 下载完成后移除链接元素
              document.body.removeChild(link);
            } else {
              this.$message.error("The attachment URL does not exist.");
            }
          } else {
            this.$message.error("The student has not uploaded any attachment.");
          }
        } catch (error) {
          this.$message.error("An error occurred while downloading the attachment:" + error.message);
          console.error("An error occurred while downloading the attachment:", error);
        }
      },

    //文件处理相关
    handleUploadError(error, files, fileList) {
      ElMessage.error("File upload error.");
    },
    
    beforeUpload(files) {
      const isPdf = files.type === 'application/pdf' || files.type === 'application/msword' || files.type === 'application/vnd.ms-powerpoint';
      if (!isPdf) {
        ElMessage.error('Only PDF, Word, and PPT files are allowed to be uploaded!');
      }
      return isPdf;
    },

    handleUploadSuccess(response, files, fileList) {
      // console.log(response);
      if (response.success) {
        const fileUrls = response.fileUrls;  // 获取返回的 fileUrl
        this.assignmentForm.files.push({ name: files.name, url: fileUrls[0] });
        // console.log("Uploaded files URL:", fileUrls);  // 打印上传文件的 URL
        ElMessage.success("File uploaded successfully!");
      } else {
        ElMessage.error("File upload failed!");
      }
    },     
     // 删除文件
    removeFile(index) {
      // 删除文件
      this.assignmentForm.files.splice(index, 1);
    },
    //更新日志
    async postLogIfNeeded(assignmentId) {
      try {
        const logData = {
          userId: this.loggedInUserId,  // 确保有有效的用户ID
          assignmentId: assignmentId,
          actionType: "submit_assignment",
          details: `Submitted assignment title ${this.assignment.title}`
        };
        // console.log("日志数据",logData)
        const response = await axios.post('http://localhost:3000/api/postLogAction', logData);
        console.log('Log posted:', response.data);
        this.fetchLogActions(this.loggedInUserId, assignmentId);  // 获取日志数据
      } catch (error) {
        console.error('Error posting log:', error);
        this.$message.error('Unable to record the log.');
      }
      
    },
    // 提交作业
    async submitAssignment() {

      // 校验作业内容
      if (!this.assignmentForm.content) {
        this.$message.error('The assignment content cannot be empty.');
        return;
      }

      // 确保文件是普通数组，而不是响应式数据
      const attachments = JSON.parse(JSON.stringify(this.assignmentForm.files));

      // 校验附件数据
      if (attachments.length === 0 || attachments.some(att => !att.name || !att.url)) {
        this.$message.error('The attachment information is incomplete.');
        return;
      }

      console.log("作业标题",this.assignment)
      // 准备提交的数据
      const payload = {
        assignment_id: this.assignment.id,
        student_id: this.loggedInUserId,  // 当前登录学生的 ID
        content: this.assignmentForm.content,
        attachments: attachments  // 使用普通数组
      };

      try {
        // 发送请求到后端
        const response = await axios.post('http://localhost:3000/api/submitAssignment', payload);

        if (response.data.success) {
          // console.log("作业提交后的log", response);
          // 提交成功后处理逻辑
          this.submitted = true;
          this.$message.success('Assignment submitted successfully!');
          sendBehaviorLog(this, 'submit_assignment', {
            hasAttachment: this.assignmentForm.files.length > 0
          });
          this.postLogIfNeeded(this.assignmentId);

        } else {
          this.$message.error('Failed to submit the assignment. Please try again later!');
        }
      } catch (error) {
        console.log(payload);
        this.$message.error('Failed to submit the assignment. Please try again later!');
        // console.error('提交作业失败2:', {
        //   message: error.message,
        //   status: error.response?.status,
        //   data: error.response?.data,
        //   headers: error.response?.headers,
        // });
      }
    },



    // 格式化日期
    formatDate(date) {
      const d = new Date(date);
      // return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      return dayjs(date).format("YYYY-MM-DD HH:mm");
    },

    logout() {
      // 处理登出逻辑
    },

    //菜单选择和跳转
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

    // 获取日志数据
    async fetchLogActions(userId, assignmentId) {
      try {
        const response = await axios.get(`/api/getLogActions/${userId}/${assignmentId}`);
        console.log(response);
        this.logs = response.data.data;
        console.log(this.logs);
        this.isEditing = new Array(this.logs.length).fill(false);  // 初始化编辑状态
      } catch (error) {
        console.error('获取日志数据失败:', error);
      }
    },

    // 开始编辑日志
    startEditing(index) {
      this.logData.text = this.logs[index].details;  // 填充当前日志内容到文本框
      this.isEditing[index] = true;  // 启动编辑模式
    },

    // 保存修改后的日志
    async saveLog(index) {
      const log = this.logs[index];
      if (log.details === this.logData.text) {
        this.$message.info('没 有更改内容');
        return;
      }

      try {
        await axios.post('/api/updateLogDetails', {
          logId: log.id,
          details: this.logData.text,
        });

        // 更新日志内容
        log.details = this.logData.text;
        this.isEditing[index] = false;  // 退出编辑模式
        this.$message.success('Log updated successfully.');
      } catch (error) {
        this.$message.error('Log updated failed.');
        console.error('Log updated failed:', error);
      }
    },

    // 取消编辑
    cancelEditing(index) {
      this.isEditing[index] = false;  // 取消编辑
    },

    // 提交新日志
    async submitLog() {
      if (!this.newLogData.text) {
        this.$message.error('Log content cannot be empty');
        return;
      }

      try {
        const response = await axios.post('/api/postLogAction', {
          userId: this.loggedInUserId,
          assignmentId: this.assignmentId,
          actionType: 'view_assignment',  // 根据需求，设置不同的 actionType
          details: this.newLogData.text,
        });
        this.logs.push(response.data.data);  // 添加新日志
        this.newLogData.text = '';  // 清空输入框
        this.$message.success('Log submitted successfully');
        this.fetchLogActions(this.loggedInUserId, this.assignmentId);  // 获取日志数据

      } catch (error) {
        this.$message.error('Failed to submit the log');
        console.error('Failed to submit the log:', error);
      }
    },

    //打开全部log
    openAllNotificationsDialog() {
      // console.log("all")
      this.allNotificationsDialogVisible = true;
    },

    //计算总时长
    beforeUnmount() {
      if (this.__stayTimer) {
        clearInterval(this.__stayTimer);
      }

      const totalStay = Math.floor((Date.now() - this.__enterTime) / 1000);

      sendBehaviorLog(this, 'leave_assignment', {
        totalStaySeconds: totalStay
      });
    },

  },
  watch: {
    selectedClass() {
      this.filterSubmissions();
    },
    selectedStatus() {
      this.filterSubmissions();
    }
  }
};