<script src="../assets/scripts/TeacherHome"></script>
<style src="../assets/styles/TeacherHome.css" scoped></style>
<template>
  <div class="teacher-home">
    <!-- 全局页头 -->
    <el-header class="global-header">
      <div class="system-title">Design-Oriented Assignment Evaluation System</div>
    </el-header>

    <el-container>
      <el-aside width="200px" class="nav-aside">
        <el-menu :default-active="activeMenu" class="el-menu-vertical-demo" @select="handleMenuSelect">
          <!-- 首页 -->
          <el-menu-item index="TeacherHome" @click="handleMenuSelect('TeacherHome')">
          <Icon icon="mdi:home"  class="custom-icon"/>  <!-- 使用 Icon 组件 -->
          <span>Home</span>
        </el-menu-item>

        <el-menu-item index="TeacherCalendar" @click="handleMenuSelect('TeacherCalendar')">
          <Icon icon="mdi:calendar"  class="custom-icon"/>  <!-- 使用 Icon 组件 -->
          <span>Calendar</span>
        </el-menu-item>

        <el-menu-item index="TeacherCourse" @click="handleMenuSelect('TeacherCourse')">
          <Icon icon="mdi:book-open-page-variant"  class="custom-icon"/>  <!-- 使用 Icon 组件 -->
          <span>My Courses</span>
        </el-menu-item>

        <el-menu-item index="TeacherGrading" @click="handleMenuSelect('TeacherGrading')">
          <Icon icon="mdi:star"  class="custom-icon"/>  <!-- 使用 Icon 组件 -->
          <span>Evaluation Settings</span>
        </el-menu-item>

        <el-menu-item index="settings" @click="handleMenuSelect('settings')">
          <Icon icon="mdi:settings" class="custom-icon"/>  <!-- 使用 Icon 组件 -->
          <span>Settings</span>
        </el-menu-item>

        </el-menu>
      </el-aside>


      <!-- 主要内容区域 -->
      <el-main>
        <!-- 面包屑导航 -->
        <div class="breadcrumb">
          <router-link to="" class="breadcrumb-item">
            <Icon icon="mdi:home"  class="custom-icon"/>
            Home
          </router-link>
          <Icon icon="mdi:account"  class="custom-icon"/>
          <span class="breadcrumb-item active">Profile</span>
        </div>

        <!-- 数据统计行 -->
        <el-row :gutter="20" class="mb-20">
          <!-- 批改进度 -->
          <el-col :span="6">
            <el-card class="stats-card-1" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>Grading Progress</span>
                </div>
              </template>
              
              <div class="progress-content">
                <!-- 使用 Flex 布局实现左右分布 -->
                <div class="progress-wrapper">
                  <!-- 左侧数据统计 -->
                  <div class="data-stats">
                    <div class="stats-item">
                      <div class="data-label">Total Assignments</div>
                      <div class="data-value">{{ totalAssignmentsAll }}</div>
                    </div>
                    <div class="stats-item">
                      <div class="data-label">Pending Grading</div>
                      <div class="data-value highlight-warning">{{ totalpendingAssignmentsCount }}</div>
                    </div>
                    <div class="stats-item">
                      <div class="data-label">Graded</div>
                      <div class="data-value highlight-success">{{ totalgradedAssignmentsCount }}</div>
                    </div>
                  </div>

                  <!-- 右侧进度图 -->
                  <div class="progress-chart">
                    <el-progress 
                      type="circle"
                      :percentage="gradingProgress"
                      :width="100"
                      :status="gradingProgress === 100 ? 'success' : ''"
                    >
                      <span class="progress-text">{{ gradingProgress }}%</span>
                    </el-progress>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>



          <!-- 课程统计 -->
          <el-col :span="10">
            <el-card class="stats-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>Course Statistics</span>
                  <el-select v-model="selectedCourse" value-key="course.id" placeholder="Select Course" style="width: 200px">
                    <el-option
                      v-for="course in courses"
                      :key="course.course.id"
                      :label="course.course.name"
                      :value="course"
                    ></el-option>
                  </el-select>
                </div>
              </template>
              <div class="stats-content">
                <el-row>
                  <el-col :span="12">
                    <div class="data-item">
                      <div class="data-value">{{ averageScore }}</div>
                      <div class="data-label">Average Score</div>
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="data-item">
                      <div class="data-value">{{ totalAssignments }}</div>
                      <div class="data-label">Total Assignments</div>
                    </div>
                  </el-col>
                </el-row>
                <div id="scoreChart" style="height: 300px; margin-top: 20px;"></div>
              </div>
            </el-card>

          </el-col>

          <!--通知-->
          <!-- 通知卡片 -->
          <el-col :span="8">
            <el-card class="info-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>Latest Notifications</span>
                  <el-button type="primary" @click="openPublishNotificationDialog">Publish</el-button>
                </div>
              </template>
              <el-timeline>
                <!-- 此处仅显示最新 5 条通知，如需调整请自行修改过滤条件 -->
                <el-timeline-item
                  v-for="(item, index) in notifications.slice(0, 5)"
                  :key="index"
                  :timestamp="item.timestamp"
                  :color="item.color"
                >
                  <div class="notice-item">
                    <div class="notice-content">{{ item.message }}</div>
                  </div>
                </el-timeline-item>
              </el-timeline>
              <div class="view-more">
                <el-link type="primary" @click="openAllNotificationsDialog">
                  View All →
                </el-link>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <!-- 通知与快速操作 -->
        <el-row :gutter="20">
          <!-- 教学日历 -->
          <el-col :span="16">
            <el-card class="dashboard-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>Teaching Calendar</span>
                  <!-- <el-date-picker
                    v-model="calendarDate"
                    type="month"
                    placeholder="选择月份"
                    @change="loadCalendarData"
                  ></el-date-picker> -->
                </div>
              </template>
              <full-calendar
                ref="calendar"
                :options="calendarOptions"
                class="custom-calendar"
              ></full-calendar>
            </el-card>
          </el-col>

          <i class="el-icon-edit"></i>

          <!--快捷操作-->
          <el-col :span="8">
            <el-card class="quick-actions-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>Quick Actions</span>
                </div>
              </template>
              <div class="action-buttons">
                
                <el-button 
                  type="primary" 
                  class="action-button"
                  @click="handleCreateAssignment"
                >
                <Icon icon="mdi:pencil" style="font-size: 24px" />

                  Create Assignment
                </el-button>

                <el-button 
                type="success" 
                class="action-button"
                @click="handleShowScoreDialog"
              >
                <Icon icon="mdi:plus-circle" style="font-size: 24px" />
                View Grades
              </el-button>
              </div>
            </el-card>
          </el-col>

        </el-row>

         <!-- 选择课程和作业的 Dialog -->
        <el-dialog
          title="View Grades"
          v-model="showScoreDialog"
          width="500px"
        >
          <div>
            <el-form>
              <el-form-item label="Select Course">
                <el-select
                  v-model="selectedCourseForDialog"
                  value-key="course.id"
                  placeholder="Please select a course"
                  @change="fetchAssignments" 
                  style="width: 100%"
                >
                  <el-option
                    v-for="course in courses"
                    :key="course.course.id"
                    :label="course.course.name"
                    :value="course"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="Select Assignment">
                <el-select
                  v-model="selectedAssignment"
                  placeholder="Please select an assignment"
                  style="width: 100%"
                >
                  <el-option
                    v-for="assignment in assignments"
                    :key="assignment.id"
                    :label="assignment.title"
                    :value="assignment.id"
                  />
                </el-select>
              </el-form-item>
            </el-form>
          </div>

          <span slot="footer" class="dialog-footer">
            
            <el-button @click="showScoreDialog = false">
                Cancel
              </el-button>
              <el-button type="primary" @click="handleGoToScoreDetail">
                Confirm
              </el-button>
          </span>
        </el-dialog>

        <!-- 发布通知弹窗 -->
        <el-dialog
          title="Publish Notification"
          v-model="publishDialogVisible"
          width="500px"
        >
          <el-form :model="publishForm">
            <el-form-item label="Content" label-width="80px">
              <el-input
                type="textarea"
                v-model="publishForm.message"
                placeholder="Please enter notification content"
                rows="5"
              ></el-input>
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="publishDialogVisible = false">Cancel</el-button>
            <el-button type="primary" @click="submitNotification">Confirm</el-button>
          </template>
        </el-dialog>
        
        <!-- 查看全部通知弹窗 -->
        <el-dialog
          v-model="allNotificationsDialogVisible"
          width="620px"
          append-to-body
          class="notification-dialog"
          :show-close="false"

        >
          <!-- Header -->
          <template #header>
            <div class="dialog-header">
              <span class="dialog-title">All Notifications</span>
              <el-button
                text
                icon="Close"
                @click="allNotificationsDialogVisible = false"
              />
            </div>
          </template>

          <!-- Body -->
          <el-timeline class="notification-timeline">
            <el-timeline-item
              v-for="(item, index) in notifications"
              :key="index"
              :timestamp="item.timestamp"
              :color="item.color"
            >
              <div class="notice-item">
                <div class="notice-content">{{ item.message }}</div>
              </div>
            </el-timeline-item>
          </el-timeline>

          <!-- Footer -->
          <template #footer>
            <el-button @click="allNotificationsDialogVisible = false">Close</el-button>
          </template>
        </el-dialog>
       
        <!-- 布置作业弹窗 -->
        <el-dialog
          title="Assign Assignment"
          v-model="assignmentDialogVisible"
          width="520px"
        >
        <el-form
          :model="assignmentForm"
          label-position="top"
        >
            <!-- 选择课程 -->
            <el-form-item label="Select Course">
              <el-select v-model="assignmentForm.courseId" placeholder="Select Course">
                <el-option
                  v-for="course in courses"
                  :key="course.course.id"
                  :label="course.course.name"
                  :value="course.course.id"
                ></el-option>
              </el-select>
            </el-form-item>
            <!-- 作业标题 -->
            <el-form-item label="Title">
              <el-input v-model="assignmentForm.title"></el-input>
            </el-form-item>

            <!-- 作业内容 -->
            <el-form-item label="Content">
              <el-input type="textarea" v-model="assignmentForm.content"></el-input>
            </el-form-item>

            <!-- 选择评价组 -->
            <el-form-item label="Select Evaluation Group">
              <el-select v-model="assignmentForm.criteriagroupId" placeholder="select Evaluation Group">
                <el-option label="-none-" value="none"></el-option> <!-- 新增无评价组选项 -->
                <el-option
                  v-for="criteriagroup in criteriagroups"
                  :key="criteriagroup.id"
                  :label="criteriagroup.title"
                  :value="criteriagroup.id"
                ></el-option>
              </el-select>
            </el-form-item>


            <!-- 查看评价组详情的小字链接 -->
            <el-form-item>
              <el-link
                v-if="assignmentForm.criteriagroupId !== 'none'"
                type="primary"
                @click="viewCriteriagroupDetails"
                style="font-size: 14px; color: #409EFF; cursor: pointer;"
              >
                View Evaluation Group Details
              </el-link>
            </el-form-item>

            <!-- 评分占比 -->
            <el-form-item label="Grading Percentage" v-if="assignmentForm.gradingMethods.length > 0">
              <div v-for="method in assignmentForm.gradingMethods" :key="method" class="grading-method">
                <el-input v-model="assignmentForm.gradingPercentage[method]" :placeholder="`${method} grading Percentage`">
                  <template #append>%</template>
                </el-input>
              </div>
            </el-form-item>

            <!-- 教师评分占比（移除输入框） -->
            <el-form-item label="Teacher's Grading Percentage">
              <div class="teacher-grading-percentage">
                {{ teacherGradingPercentage }}%
              </div>
            </el-form-item>
            <!-- 开始时间 -->
            <el-form-item label="Start Time">
              <el-date-picker v-model="assignmentForm.startDate" type="datetime" placeholder="Select the start time."></el-date-picker>
            </el-form-item>

            <!-- 截止时间 -->
            <el-form-item label="End Time">
              <el-date-picker v-model="assignmentForm.dueDate" type="datetime" placeholder="Select the end time."></el-date-picker>
            </el-form-item>
          </el-form>

            <!-- 查看评价组详情弹窗 -->
            <el-dialog
              title="Evaluation Group Details"
              v-model="criteriagroupDialogVisible"
              width="50%"
            >
              <p v-if="criteriagroupDetails">
                <strong>Group Title:</strong> {{ criteriagroupDetails.title }}
              </p>
              <p v-if="criteriagroupDetails">
                <strong>Description:</strong> {{ criteriagroupDetails.description }}
              </p>
              <p v-if="criteriagroupDetails">
                <strong>Criteria:</strong>
                <ul>
                  <li v-for="(criteria, index) in criteriagroupDetails.criteria" :key="index">
                    <strong>{{ criteria.name }}:</strong> {{ criteria.description }}
                  </li>
                </ul>
              </p>
              <el-button @click="criteriagroupDialogVisible = false">Close</el-button>
            </el-dialog>
            
          <el-form-item label="Attachments">
            <el-upload
              action="http://localhost:3000/api/upload"
              :show-file-list="false"
              :file-list="assignmentForm.files"
              :on-success="handleUploadSuccess"
              :on-error="handleUploadError"
              :before-upload="beforeUpload"
              multiple
              :limit="3"
              name="files">
              <el-button type="primary">Click to Upload</el-button>
              <template #tip>
                <div class="el-upload__tip">
                  Supports PDF/Word/PPT formats, single file size not exceeding 10MB, up to 3 files can be uploaded
                </div>
              </template>
            </el-upload>
            <div v-if="assignmentForm.files">
              <el-tag v-for="(files, index) in assignmentForm.files" :key="index" type="success" closable @close="removeFile(index)">
                {{ files.name }}
              </el-tag>
            </div>
          </el-form-item>
          <!-- Footer -->
          <template #footer>
            <el-button @click="assignmentDialogVisible = false">Cancel</el-button>
            <el-button type="primary" @click="submitAssignment">Publish Assignment</el-button>
          </template>
        </el-dialog>

        
      </el-main>
    </el-container>
  </div>
</template>
