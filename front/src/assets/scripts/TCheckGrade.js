import axios from "axios";
import dayjs from "dayjs";
import { jwtDecode } from "jwt-decode";

export default {
  name: "TCheckGrade",

  data() {
    return {
      // 基本信息
      assignment: {},
      studentSubmission: null,
      scores: [],
      logs: [],

      gradingOptions: [],
      evaluationMethods: ["teacher", "self", "peer"],

      assignmentId: this.$route.query.assignmentId || null,
      studentId: this.$route.query.studentId || null,
      loggedInUserId: null,

      // 评分标准
      criteriaDetailsVisible: false,
      criteriaDetails: "",

      // 风险评分
      riskScore: 0,
      riskIndicators: {
        stayTime: 0,
        totalScore: null,
      },
      riskReasons: [],
      riskScoreDialogVisible: false,

      // AI 分析
      aiDialogVisible: false,
      aiLoading: false,
      aiResult: null,
    };
  },

  created() {
    const token = localStorage.getItem("token");
    if (token) {
      this.loggedInUserId = jwtDecode(token).id;
    }
  },

  mounted() {
    this.fetchAssignmentAndSubmission();
    this.fetchScores();
    this.fetchLogs();
    this.fetchTotalScore();
    this.fetchRiskScore();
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
    formatDate(date) {
      return date ? dayjs(date).format("YYYY-MM-DD HH:mm") : "";
    },

    /* ========== 风险评分 ========== */
    async fetchRiskScore() {
      try {
        const res = await axios.get("http://localhost:3000/api/getRiskScore", {
          params: {
            assignmentId: this.assignmentId,
            userId: this.studentId,
          },
        });

        this.riskScore = res.data.riskScore;
        this.riskIndicators = res.data.indicators || {};
        console.log("res.data.reasons:", res.data.indicators);
        this.riskReasons = res.data.reasons || [];
      } catch (e) {
        console.error("Failed to fetch risk score", e);
      }
    },

    openRiskScoreDialog() {
      this.riskScoreDialogVisible = true;
    },

    /* ========== AI 分析 ========== */
    async openAiDialog() {
      this.aiDialogVisible = true;
      await this.fetchAiAdvice();
    },

    async fetchAiAdvice() {
      this.aiLoading = true;
      try {
        const res = await axios.get(
          "http://localhost:3000/api/aiRiskAdvice",
          {
            params: {
              assignmentId: this.assignmentId,
              userId: this.studentId,
            },
          }
        );
        this.aiResult = res.data;
      } catch (e) {
        console.error("AI analysis failed", e);
        this.aiResult = {
          ai: {
            summary: "AI analysis failed (automatically downgraded to rule-based analysis)",
            reasons: [],
            suggestions: [],
            notices: [e?.response?.data?.message || e.message],
          },
          indicators: this.riskIndicators,
          rule: { riskScore: this.riskScore },
        };
      } finally {
        this.aiLoading = false;
      }
    },

    /* ========== 作业 & 提交 ========== */
    async fetchAssignmentAndSubmission() {
      if (!this.assignmentId) return;

      try {
        const res = await axios.get(`/api/submissions/${this.assignmentId}`);
        this.assignment = {
          ...res.data.assignment,
          score: this.assignment.score || "-",
        };
        const criteriaGroupId = this.assignment.criteriagroup_id;
        const criteriaRes = await axios.get(
          `http://localhost:3000/api/getCriteria?group_id=${criteriaGroupId}`
        );
        this.criteriaDetails = this.formatCriteriaDetails(criteriaRes.data);

        let methods = this.assignment.grading_methods || [];
        console.log("Original grading methods:", methods);
        if (!methods.includes("Teacher-assessment")) methods.push("Teacher-assessment");
        this.gradingOptions = methods;

        if (res.data.submissions) {
          this.studentSubmission =
            res.data.submissions.find(
              (s) => s.student_id == this.studentId
            ) || null;
        }
      } catch (e) {
        console.error("获取作业失败", e);
      }
    },

    formatCriteriaDetails(details) {
      return details
        .map(
          (g) => `
        <div>
          <h3>${g.title}</h3>
          <p>${g.description}</p>
          ${g.criteria
            .map(
              (c) => `<div><strong>${c.name}</strong>: ${c.description}</div>`
            )
            .join("")}
        </div>`
        )
        .join("");
    },

    toggleCriteriaDetails() {
      this.criteriaDetailsVisible = !this.criteriaDetailsVisible;
    },

    /* ========== 分数 ========== */
    async fetchScores() {
      if (!this.assignmentId || !this.studentId) return;
      try {
        const res = await axios.get("http://localhost:3000/api/getScores", {
          params: {
            assignmentId: this.assignmentId,
            studentId: this.studentId,
          },
        });
        if (res.data.success) this.scores = res.data.data;
      } catch (e) {
        console.error("获取评分失败", e);
      }
    },

    scoresOf(method) {
      return this.scores.filter((s) => s.score_type === method);
    },

    async fetchTotalScore() {
      try {
        const res = await axios.get(
          "http://localhost:3000/api/getTotalScore",
          {
            params: {
              assignmentId: this.assignmentId,
              userId: this.studentId,
            },
          }
        );
        this.assignment.score = res.data?.totalScore ?? "-";
      } catch {
        this.assignment.score = "-";
      }
    },

    /* ========== 日志 ========== */
    async fetchLogs() {
      try {
        const res = await axios.get(
          `/api/getLogActions/${this.studentId}/${this.assignmentId}`
        );
        this.logs = res.data.data || [];
      } catch (e) {
        console.error("获取日志失败", e);
      }
    },
  },
};
