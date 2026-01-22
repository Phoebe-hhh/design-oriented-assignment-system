<script src="../assets/scripts/SCheckGrade.js"></script>
<style src="../assets/styles/SCheckGrade.css" scoped></style>
<template>
  <div class="SCheckGrade">
  <el-container>
    <!-- 全局页头 -->
    <el-header class="global-header">
      <div class="system-title">Design-Oriented Assignment Evaluation System</div>
      <!-- <el-button type="danger" @click="logout" class="logout-button">退出登录</el-button> -->
    </el-header>

    <el-container>
      <!-- 左侧导航栏 -->
      <el-aside width="200px" class="nav-aside">
        <el-menu :default-active="activeMenu" class="el-menu-vertical-demo" @select="handleMenuSelect">
          <el-menu-item index="StudentHome" @click="handleMenuSelect('StudentHome')">
            <Icon icon="mdi:home"  class="custom-icon"/> 
            <span>Home</span>
          </el-menu-item>
          <el-menu-item index="StudentCalendar" @click="handleMenuSelect('StudentCalendar')">
            <Icon icon="mdi:calendar"  class="custom-icon"/> 
            <span>Calendar</span>
          </el-menu-item>
          <el-menu-item index="StudentCourse" @click="handleMenuSelect('StudentCourse')">
            <Icon icon="mdi:book-open-page-variant"  class="custom-icon"/> 
            <span>My Courses</span>
          </el-menu-item>
          <el-menu-item index="StudentSetting"  @click="handleMenuSelect('StudentSetting')">
            <Icon icon="mdi:settings" class="custom-icon"/>  
            <span>Settings</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 右侧主要内容 -->
      <el-main>
        <!-- 面包屑导航 -->
        <div class="breadcrumb">
          <router-link :to="{ name: 'StudentHome' }" class="breadcrumb-item">
            <Icon icon="mdi:home" class="custom-icon"/>
            Home
          </router-link>
          <router-link :to="{ name: 'StudentCourse' }" class="breadcrumb-item">
            <Icon icon="mdi:book" class="custom-icon"/>
            My Courses
          </router-link>
          <router-link
            :to="{ 
              name: 'StudentCourseDetail', 
              params: { courseId: $route.query.courseId }
            }"
            class="breadcrumb-item"
          >
            <Icon icon="mdi:book-open" class="custom-icon"/>
            Course Details
          </router-link>
          <router-link
            :to="{ 
              name: 'StudentAssigmentsDetail', 
              params: { id: $route.query.assignmentId }, 
              query: { courseId: $route.query.courseId }
            }"
            class="breadcrumb-item"
          >
            <Icon icon="mdi:book-open" class="custom-icon"/>
            Assignment Details
          </router-link>
          <Icon icon="mdi:file-document" class="custom-icon"/>
          <span class="breadcrumb-item active">View Score</span>
        </div>

        <!-- 学生作业 + 日志 同行布局 -->
        <div class="student-log-container">
          <div class="student-submission-left" v-if="studentSubmission">
            <div class="student-submission">
              <div class="student-submission-header">
                <h3>Assignment Submission Details</h3>
                <span 
                    class="score" 
                    style="font-size: 20px; color: #fff; margin-left: 20px; cursor: default; padding: 5px 15px; border-radius: 20px; background-color: #3c8dbc; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);" 
                    >
                    Score:{{ assignment.score !== undefined ? assignment.score : '-' }}
                </span>
              </div>
              
              <p>Time: {{ formatDate(studentSubmission.submission_date) }}</p>
              <p>Content: {{ studentSubmission.content }}</p>
              <el-button type="text" @click="toggleCriteriaDetails">View the grading criteria</el-button>

              <el-dialog
                title="Grading Criteria Description"
                v-model="criteriaDetailsVisible"
                width="30%"
              >
                <div v-html="criteriaDetails"></div>
              </el-dialog>

              <div v-if="studentSubmission.attachments && studentSubmission.attachments.length > 0">
                <p>Attachments:</p>
                <ul>
                  <li
                    v-for="(attach, index) in studentSubmission.attachments"
                    :key="index"
                  >
                    <a :href="attach.url" target="_blank">{{ attach.name }}</a>
                    <el-button @click="downloadFile(attach.url)">Download</el-button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div class="log-container-right">
            <h3 class="log-title">Activity Logs</h3>
            <!-- 检查日志数组是否为空 -->
            <div v-if="logs.length === 0" class="no-logs">
              <p>No logs submitted by this student.</p>
            </div>
            <div v-else class="timeline">
              <div
                v-for="(item, idx) in logs"
                :key="item.id"
                class="timeline-item"
              >
                <!-- 圆点 -->
                <div
                  class="timeline-dot"
                  :style="{ backgroundColor: item.color || '#90CAF9' }"
                ></div>
                <!-- 竖线 -->
                <div class="timeline-line"></div>
                <!-- 日志文本 -->
                <div class="timeline-content">
                  <div class="details">{{ item.details }}</div>
                  <div class="timestamp">{{ item.timestamp }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>



        <!-- 三种评价方式卡片，一行横排，固定高度，横向滚动 -->
        <div class="evaluation-cards">
          <div 
            v-for="method in evaluationMethods" 
            :key="method" 
            class="evaluation-card"
          >
          <el-card>
            <h3 class="card-title">{{ method }}</h3>

            <!-- 判断是否开启 -->
            <div v-if="!gradingOptions.includes(method)">
              <p class="gray-tip">{{ method }} is not enabled for this assignment.</p>
            </div>
            <!-- 已开启但 scores 无数据 -->
            <div v-else-if="scoresOf(method).length === 0">
              <p class="gray-tip">{{ method }} scores have not submit yet.</p>
            </div>
            <!-- 已开启并有数据 -->
            <div v-else>
              <div 
                v-for="score in scoresOf(method)" 
                :key="score.id" 
                class="score-content"
              >
                <p><strong>Score</strong>：{{ score.score }}</p>
                <p><strong>Comment</strong>：{{ score.comment }}</p>

                <div v-if="score.criteria_feedback" class="criteria-feedback">
                  <div 
                    v-for="(feedbackGroup, groupName) in score.criteria_feedback" 
                    :key="groupName" 
                    class="feedback-group"
                  >
                    <h4>Criteria Group: {{ groupName }}</h4>
                    <div 
                      v-for="(feedbackText, criterionName) in feedbackGroup" 
                      :key="criterionName"
                      class="feedback-item"
                    >
                      <strong>{{ criterionName }}</strong>：{{ feedbackText }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </el-card>
            
          </div>
        </div>
      </el-main>
    </el-container>
  </el-container>
  </div>
</template>
