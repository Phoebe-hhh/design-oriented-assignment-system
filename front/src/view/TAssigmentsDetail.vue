<script src="../assets/scripts/TAssignmentsDetails.js"></script>
<style src="../assets/styles/TAssignmentsDetails.css" scoped></style>

<template>
  <div class="TAssignmentsDetails">

  <el-container>
          <!-- 全局页头：系统名称和导航定位 -->
    <el-header class="global-header">
      <div class="system-title">Design-Oriented Assignment Evaluation System</div>

    </el-header>
    <el-container>
      <!-- 左侧导航栏 -->
      <el-aside width="200px" class="nav-aside">
        <el-menu :default-active="activeMenu" class="el-menu-vertical-demo" @select="handleMenuSelect">
          <!-- 首页 -->
          <el-menu-item index="TeacherHome" @click="handleMenuSelect('TeacherHome')">
            <Icon icon="mdi:home"  class="custom-icon"/> 
            <span>Home</span>
          </el-menu-item>

          <el-menu-item index="TeacherCalendar" @click="handleMenuSelect('TeacherCalendar')">
            <Icon icon="mdi:calendar"  class="custom-icon"/> 
            <span>Calendar</span>
          </el-menu-item>

          <el-menu-item index="TeacherCourse" @click="handleMenuSelect('TeacherCourse')">
            <Icon icon="mdi:book-open-page-variant"  class="custom-icon"/> 
            <span>My Courses</span>
          </el-menu-item>

          
          <el-menu-item index="TeacherGrading" @click="handleMenuSelect('TeacherGrading')">
            <Icon icon="mdi:star"  class="custom-icon"/> 
            <span>Evaluation Settings</span>
          </el-menu-item>


          <el-menu-item index="settings" @click="handleMenuSelect('settings')">
            <Icon icon="mdi:settings" class="custom-icon"/>  
            <span>Settings</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 右侧内容区域 -->
      <el-main>
        <div class="breadcrumb">
          <router-link :to="{ name: 'TeacherHome' }" class="breadcrumb-item">
            <Icon icon="mdi:home"  class="custom-icon"/>
            Home          
          </router-link>
          <router-link :to="{ name: 'TeacherCourse' }" class="breadcrumb-item">
            <Icon icon="mdi:book"  class="custom-icon"/>
            <i class="el-icon-house"></i>My Courses
          </router-link>
          <router-link
            v-if="courseId"
            :to="{ name: 'TeacherCourseDetails', params: { courseId } }"
            class="breadcrumb-item"
          >
          <Icon icon="mdi:book-open"  class="custom-icon"/>
            <i class="el-icon-house"></i>Course Details
          </router-link>
          <Icon icon="mdi:file-document"  class="custom-icon"/>
          <i class="breadcrumb-item active">Assignment Details</i>
        </div>
      <p class="page-desc">
        This page provides detailed information about the assignment, including submissions, grading results, and learning behavior analytics.
      </p>
        <!-- 作业信息 -->
        <el-card class="assignment-card">
          <div class="card-header-bg">
            <div class="card-header-left">
              <div class="card-title">{{ assignment.title }}</div>
              <div class="card-subtitle">Due: {{ formatDate(assignment.due_date) }}</div>
            </div>

            <div class="card-header-actions">
              <el-button size="mini" @click="$router.back()">Back</el-button>
              <el-button type="primary" size="mini" @click="downAssignmentFile">
                Download Materials
              </el-button>
            </div>
          </div>

          <div class="card-body">
            <p class="assignment-description">{{ assignment.content }}</p>
          </div>
        </el-card>



        <el-card class="score-card">
          <div class="card-header-bg">
            <div class="card-header-left">
              <div class="card-title">Score Distribution</div>
              <div class="card-subtitle">
                This chart summarizes score ranges to help identify performance patterns.
              </div>
            </div>

            <div class="card-header-actions">
              <el-button type="text" @click="getDetailScore()">View Details</el-button>
            </div>
          </div>

          <div class="card-body">
            <div id="scoreChart" class="chart-container"></div>
          </div>
        </el-card>





        <!-- 作业提交情况 -->
        <el-card class="submission-card">
          <div class="card-header-bg">
            <div class="card-header-left">
              <div class="card-title">Submission Overview</div>
              <div class="card-subtitle">Filter by class and grading status.</div>
            </div>
          </div>

          <div class="card-body">
            <div class="filter-bar">
              <el-select
                v-model="selectedClass"
                placeholder="Select Class"
                clearable
                size="small"
                @change="filterSubmissions"
                style="width: 200px;"
              >
                <el-option
                  v-for="classItem in classes"
                  :key="classItem.value"
                  :label="classItem.label"
                  :value="classItem.value"
                />
              </el-select>

              <el-radio-group
                v-model="selectedStatus"
                @change="filterSubmissions"
                size="small"
                style="margin-left: 10px;"
              >
                <el-radio-button label="Ungraded">Ungraded</el-radio-button>
                <el-radio-button label="Graded">Graded</el-radio-button>
                <el-radio-button label="All">All</el-radio-button>
              </el-radio-group>
            </div>

            <el-table
              v-if="filteredSubmissions && filteredSubmissions.length > 0"
              :data="filteredSubmissions"
              style="width: 100%"
            >
              <el-table-column prop="User.username" label="Student Name" />
              <el-table-column prop="content" label="Submission Content">
                <template #default="{ row }">
                  <div class="content-container">{{ row.content }}</div>
                </template>
              </el-table-column>

              <el-table-column prop="submission_date" label="Submission Time">
                <template #default="{ row }">{{ formatDate(row.submission_date) }}</template>
              </el-table-column>

              <el-table-column prop="status" label="Status" />

              <el-table-column label="Actions" width="300">
                <template #default="{ row }">
                  <div class="action-buttons">

                    <el-button v-if="row.status === 'UnGraded'" type="primary" size="mini" @click="openGradeDialog(row)">Grade</el-button>
                    <el-button v-if="row.status === 'Graded'" type="success" size="mini" @click="openViewDialog(row)">View</el-button>
                    <el-button v-if="row.content" type="success" size="mini" @click="downloadFile(row.content)">Download</el-button>
                    <el-button v-if="row.content" type="success" size="mini" @click="openLogDialog(row)">View Logs</el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>

            <div v-else class="no-data-message">No submissions available</div>
          </div>
        </el-card>

        
        <!-- 评分对话框 -->

        <!-- Header -->
        <template #header>
          <div class="dialog-header-simple">
            Assignment Grading
          </div>
        </template>

        <!-- Body -->
         <el-dialog
          v-model="gradeDialogVisible"
          width="60%"
          class="grading-dialog-scroll"
>
        <el-form :model="gradeForm" label-width="140px">
            <div class="dialog-scroll-body">


          <!-- ① Student Submission -->
          <div class="section">
            <div class="section-title">Student Submission</div>

              <div class="submission-block">
                <div class="block-label">Submission Content</div>
                <el-input
                  type="textarea"
                  v-model="gradeForm.submissionContent"
                  disabled
                  rows="4"
                />
              </div>

          </div>

          <el-divider />

          <!-- ② Learning Behavior -->
          <div class="section">
            <div class="section-title">Learning Behavior Analysis</div>
            <div class="section-hint">
              Effective Reading Time: {{ engagementMetrics }} seconds
            </div>
          </div>

          <el-divider />

          <!-- ③ Evaluation -->
          <div class="section score-section">
            <div class="section-title">Evaluation</div>

            <div
              v-for="group in evaluationGroups"
              :key="group.name"
              class="score-group"
            >
              <div class="score-group-title">{{ group.name }}</div>
              <div class="score-group-desc">
                {{ group.description }}
              </div>

                <div class="score-item" v-for="criterion in group.criteria" :key="criterion.name">
                  <div class="score-label">
                    {{ criterion.name }}
                    <el-tooltip effect="dark" :content="criterion.details">
                      <Icon icon="mdi:help-circle" class="help-icon" />
                    </el-tooltip>
                  </div>

                  <el-input-number
                    v-model="criteriaFeedback[group.name][criterion.name]"
                    :disabled="isViewOnly"
                    min="0"
                    max="100"
                  />
                </div>
            </div>
          </div>

          <el-divider />

          <!-- ④ Final Evaluation -->
          <div class="section">
            <div class="section-title">Final Evaluation</div>

            <el-form-item label="Total Score">
              <el-input v-model="computedTotalScore" disabled />
            </el-form-item>

            <el-form-item label="Feedback">
              <el-input
                type="textarea"
                v-model="gradeForm.comment"
                :disabled="isViewOnly"
                rows="3"
              />
            </el-form-item>
          </div>
        </div>
        </el-form>

        <!-- Footer -->
        <template #footer>
          <el-button @click="gradeDialogVisible = false">Cancel</el-button>
          <el-button
            type="primary"
            @click="submitGrade"
            :disabled="isViewOnly"
          >
            Submit
          </el-button>
        </template>
      </el-dialog>


        <el-dialog
          title="Activity Logs"
          v-model="logDialogVisible"
          width="600px"
          append-to-body
        >
          <el-timeline>
            <el-timeline-item
              v-for="(log, index) in logs"
              :key="log.id"
              :timestamp="log.timestamp"
              :color="log.color"
            >
              <div>{{ log.details }}</div>
            </el-timeline-item>
          </el-timeline>
          <template #footer>
            <el-button @click="logDialogVisible = false">Close</el-button>
          </template>
        </el-dialog>

      </el-main>
    </el-container>

  </el-container>
  </div>
</template>


