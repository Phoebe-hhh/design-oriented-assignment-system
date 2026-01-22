<script src="../assets/scripts/StudentAssignmentsDetails.js"></script>
<style src="../assets/styles/StudentAssignmentsDetails.css" scoped></style>

<template>
  <div class="StudentAssignmentsDetails">
  <el-container>
    <!-- 全局页头：系统名称和导航定位 -->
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

      <!-- 右侧内容区域 -->
      <el-main >
        <div class="breadcrumb">
          <router-link :to="{ name: 'StudentHome' }" class="breadcrumb-item">
            <Icon icon="mdi:home"  class="custom-icon"/>
            Home           
          </router-link>
          <router-link :to="{ name: 'StudentCourse' }" class="breadcrumb-item">
            <Icon icon="mdi:book"  class="custom-icon"/>
            <i class="el-icon-house"></i>My Courses
          </router-link>
          <router-link
            v-if="courseId"
            :to="{ name: 'StudentCourseDetail', params: { courseId } }"
            class="breadcrumb-item"
          >
          <Icon icon="mdi:book-open"  class="custom-icon"/>
            <i class="el-icon-house"></i>Course Details
          </router-link>
          <Icon icon="mdi:file-document"  class="custom-icon"/>
          <span class="breadcrumb-item active">Assignment Details</span>
        </div>
        <p class="page-desc">
          This page provides detailed information about the assignment, including submissions, grading results, and learning behavior analytics.
        </p>

          <!--作业详情区域-->
          <!-- <el-col :span="6" :offset="0"> -->
            <el-card class="assignment-card">
            <div class="card-header-bg">
              <div class="card-header-left">
                <div class="card-title">{{ assignment.title }}</div>

                <div class="score-row" v-if="isAssignmentDue">
                  <!-- 状态 Tag -->
                  <el-tag
                    type="success"
                    effect="dark"
                    class="score-tag"
                  >
                    Score {{ assignment.score ?? '-' }}
                  </el-tag>

                  <!-- 查看详情按钮 -->
                  <el-button
                    type="primary"
                    size="mini"
                    plain
                    @click="Detail"
                  >
                    View Details
                  </el-button>
                </div>

                <div class="card-subtitle">
                  Due: {{ formatDate(assignment.due_date) }}
                </div>
              </div>


              <div class="card-header-actions">
                <el-button type="mini" @click="$router.back()" class="back-button">Back</el-button>
                <el-button type="primary" size="mini" @click="downAssignmentFile()" v-if="!submitted">Download</el-button>
              </div>

            </div>
              <div class="card-body">
                <p class="assignment-description">{{ assignment.content }}</p>
              </div>

              <el-link class="toggleCriteriaDetails" type="text" @click="toggleCriteriaDetails">View Grading Criteria</el-link>
              
              <el-dialog
                v-model="criteriaDetailsVisible"
                width="40%"
                class="criteria-dialog"
              >
                <template #header>
                  <div class="criteria-dialog-title">Evaluation Group Details</div>
                </template>

                <div class="criteria-dialog-body">
                  <div v-for="(group, idx) in evaluationGroups" :key="idx" class="criteria-block">
                    <div class="criteria-row">
                      <span class="criteria-label">Group Name:</span>
                      <span class="criteria-value">{{ group.name }}</span>
                    </div>

                    <div class="criteria-row">
                      <span class="criteria-label">Description:</span>
                      <span class="criteria-value">{{ group.description }}</span>
                    </div>

                    <div class="criteria-row criteria-row-top">
                      <span class="criteria-label">Criteria:</span>
                      <ul class="criteria-list">
                        <li v-for="(c, cidx) in group.criteria" :key="cidx">
                          <strong>{{ c.name }}:</strong> {{ c.description }}
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
                <template #footer>
                  <el-button size="mini" @click="criteriaDetailsVisible = false" class="criteria-close-btn">
                    Close
                  </el-button>
                </template>
              </el-dialog>

            </el-card>

          <!-- </el-col> -->
          <!--互评列表-->
          <!-- 显示互评和自评 -->
        <!-- 互评 + 自评（统一一行） -->
        <el-row :gutter="20">

          <!-- ========== Peer Review ========== -->
          <el-col :span="12" >
            <el-card class="peerScore-card">
              <div class="card-header-bg">
                <div class="card-title">Peer Review Status</div>
              </div>

              <div class="card-body padded-body">
                <div v-if="!showPeerReview">
                  <div class="empty-text">
                    Peer review is not enabled for this assignment.
                  </div>
                </div>

                <div v-else-if="!isAssignmentDue">
                  <div class="empty-text">
                    Reviews will be available after the deadline.
                  </div> 
 
                </div>

                <div v-else>
                  <el-table :data="peerSubmissions" style="width: 100%">
                    <el-table-column prop="User.username" label="Student Name" />
                    <el-table-column label="Submission Time">
                      <template #default="{ row }">
                        {{ row.submission_date ? formatDate(row.submission_date) : 'Not Submitted' }}
                      </template>
                    </el-table-column>

                    <el-table-column label="Status">
                      <template #default="{ row }">
                        <el-tag
                          :type="row.peerReviewStatus === 'Graded' ? 'success' : 'warning'"
                          size="small"
                        >
                          {{ row.peerReviewStatus }}
                        </el-tag>
                      </template>
                    </el-table-column>

                    <el-table-column label="Actions" width="160">
                      <template #default="{ row }">
                        <div class="action-column">
                          <el-button
                            v-if="row.peerReviewStatus === 'Ungraded'"
                            type="primary"
                            size="mini"
                            @click="openGradeDialog(row, 'Peer-assessment')"
                          >
                            Peer Review
                          </el-button>

                          <el-button
                            v-else
                            type="success"
                            size="mini"
                            @click="openViewDialog(row,'Peer-assessment')"
                          >
                            View Details
                          </el-button>

                          <el-button
                            type="info"
                            size="mini"
                            plain
                            @click="downloadStuFiles(row)"
                          >
                            Download
                          </el-button>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </div>
            </el-card>
          </el-col>

          <!-- ========== Self Review ========== -->
          <el-col :span="12">
            <el-card class="peerScore-card">
              <div class="card-header-bg">
                <div class="card-title">Self Review Status</div>
              </div>

              <div class="card-body padded-body">
                <div v-if="!showSelfReview">
                  <div class="empty-text">
                    Self review is not enabled for this assignment.
                  </div>
                </div>

                <div v-else-if="!isAssignmentDue">
                  <div class="empty-text">
                    Reviews will be available after the deadline.
                  </div>
                </div>

                <div v-else>
                  <el-table
                    :data="selfSubmission ? [selfSubmission] : []"
                    style="width: 100%"
                  >
                    <el-table-column prop="User.username" label="Student Name" />
                    <el-table-column label="Submission Time">
                      <template #default="{ row }">
                        {{ row.submission_date ? formatDate(row.submission_date) : 'Not Submitted' }}
                      </template>
                    </el-table-column>

                    <el-table-column label="Status">
                      <template #default="{ row }">
                        <el-tag
                          :type="row.selfReviewStatus === 'Graded' ? 'success' : 'warning'"
                          size="small"
                        >
                          {{ row.selfReviewStatus }}
                        </el-tag>
                      </template>
                    </el-table-column>

                    <el-table-column label="Actions" width="160">
                      <template #default="{ row }">
                        <div class="action-column">
                          <el-button
                            v-if="row.selfReviewStatus === 'Ungraded'"
                            type="primary"
                            size="mini"
                            @click="openGradeDialog(row, 'Self-assessment')"
                          >
                            Self Review
                          </el-button>

                          <el-button
                            v-else
                            type="success"
                            size="mini"
                            @click="openViewDialog(row,'Self-assessment')"
                          >
                            View Details
                          </el-button>

                          <el-button
                            type="info"
                            size="mini"
                            plain
                            @click="downloadStuFiles(row)"
                          >
                            Download
                          </el-button>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </div>
            </el-card>
          </el-col>

        </el-row>

        <!-- 作业信息 -->
         <el-row :gutter="20" class="studentCard">
          <el-col :span="16" :offset="0">
            <!-- 作业提交 -->
            <el-card class="submission-card">
              <el-form :model="assignmentForm">
                <el-form-item label="Content">
                  <el-input
                    type="textarea"
                    v-model="assignmentForm.content"
                    placeholder="Please enter your assignment content here"
                    rows="15"
                    :disabled="isAssignmentDue"
                  />
                </el-form-item>

                <el-form-item label="Attachments" class="attachments-item">
                    <div class="upload-wrap">
                      <el-upload
                        action="http://localhost:3000/api/upload"
                        :show-file-list="false"
                        :file-list="assignmentForm.files"
                        :on-success="handleUploadSuccess"
                        :on-error="handleUploadError"
                        :before-upload="beforeUpload"
                        multiple
                        :limit="3"
                        name="files"
                        :disabled="isAssignmentDue" 
                      >
                        <el-button type="primary" :disabled="isAssignmentDue">Upload Files</el-button> <!-- 禁用上传按钮 -->
                        <template #tip>
                          <div class="el-upload__tip">
                            Supports PDF / Word / PPT files. Max 10MB per file, up to 3 files.
                          </div>
                        </template>
                      </el-upload>

                      <div v-if="assignmentForm.files.length > 0" class="upload-result">
                        <el-tag v-for="(files, index) in assignmentForm.files" 
                        :key="index" 
                        type="success" 
                        closable 
                        @close="removeFile(index)" 
                        class="file-tag"
                        :disabled="isAssignmentDue">
                          {{ files.name }}
                        </el-tag>
                      </div>
                    </div>
                </el-form-item>

                <!-- 保存与提交按钮 -->
                <div class="button-group">
                  <el-button type="primary" @click="submitAssignment" :disabled="isAssignmentDue">Submit</el-button> <!-- 根据 isAssignmentDue 禁用提交按钮 -->
                </div>
              </el-form>
            </el-card>


              <!-- 提交成功提示 -->
              <el-message v-if="messageVisible" type="success" show-close>
                Assignment submitted successfully!
              </el-message>
          </el-col>

           <!-- 日志记录区 -->
           <el-col :span="8" :offset="0">
            <div class="log-container">
              <!-- 显示日志记录 -->
              <el-card class="log-card">
                <div class="card-header-bg">
                  <div class="card-title"> Learning Logs</div>
                </div>
                
                <div class="card-body">

                <el-timeline>
                  <!-- 检查日志是否为空，如果为空则显示提示信息 -->
                  <el-timeline-item
                    v-if="logs.length === 0"
                    :key="'no-log'"
                    color="gray"
                  >
                    <div>No logs submitted yet</div>
                  </el-timeline-item>
                  <!-- 如果有日志，展示日志内容 -->
                  <el-timeline-item
                    v-for="(log, index) in logs.slice(0, 4)"
                    :key="log.id"
                    :timestamp="log.timestamp"
                    :color="log.color"
                  >
                    <div v-if="!isEditing[index]">
                      <span>{{ log.details }}</span>
                      <el-button
                        type="text"
                        size="mini"
                        @click="startEditing(index)"
                        class="edit-button"
                        :disabled="isAssignmentDue"
                      >
                        Edit
                      </el-button>
                    </div>
                    <div v-else>
                      <el-input
                        v-model="logData.text"
                        type="textarea"
                        placeholder="修改日志内容"
                        rows="3"
                      />
                      <el-button
                        type="primary"
                        size="mini"
                        @click="saveLog(index)"
                      >
                        Save
                      </el-button>
                      <el-button
                        type="danger"
                        size="mini"
                        @click="cancelEditing(index)"
                      >
                        Cancel
                      </el-button>
                    </div>
                  </el-timeline-item>
                </el-timeline>
                <div class="view-more">
                  <el-link type="primary" @click="openAllNotificationsDialog">
                    View all logs →
                  </el-link>
                </div>
                <el-divider></el-divider>

                <!-- 新日志记录 -->
                <el-form :model="newLogData">
                  <el-form-item label="Log Record">
                    <el-input
                      type="textarea"
                      v-model="newLogData.text"
                      placeholder="Record your learning activities here..."
                      rows="4"
                      :disabled="isAssignmentDue"
                    />
                  </el-form-item>
                  <el-button
                    type="success"
                    size="mini"
                    @click="submitLog"
                    :disabled="isAssignmentDue"
                  >
                    Save Log
                  </el-button>
                </el-form>
                </div>

              </el-card>
            </div>
          </el-col>

         </el-row>

        <!-- 查看全部日志弹窗 -->
        <el-dialog
          title="All Logs"
          v-model="allNotificationsDialogVisible"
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
            <el-button @click="allNotificationsDialogVisible = false">Close</el-button>
          </template>
        </el-dialog>


        <template #header>
          <div class="dialog-header-simple">
            Assignment Grading
          </div>
        </template>
        <el-dialog
          v-model="gradeDialogVisible"
          width="60%"
          class="grading-dialog-scroll">
        
        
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


          <!-- 评分对话框 -->
        <!-- <el-dialog title="Grade" v-model="gradeDialogVisible" width="40%"
        @closed="resetCriteriaFeedback"
        >        
          <el-form :model="gradeForm" label-width="80px">
            <el-form-item label="Assignment">
              <el-input type="textarea" v-model="gradeForm.submissionContent" disabled></el-input>
            </el-form-item>

            <div v-for="group in evaluationGroups" :key="group.name">
              <h3>{{ group.name }}</h3>
              <p>{{ group.description }}</p>
              <div v-for="criterion in group.criteria" :key="criterion.name">
                <el-form-item :label="`${criterion.name} `">


                  <el-input-number
                    v-model="criteriaFeedback[group.name][criterion.name]"
                    :disabled="isViewOnly"
                    min="0"
                    max="100"
                    label="Score"
                  ></el-input-number>


                  <el-tooltip class="item" effect="dark" :content="criterion.details" placement="top">
                    <Icon icon="mdi:help-circle" class="custom-icon" />
                  </el-tooltip>
                </el-form-item>
              </div>
            </div>
            <el-form-item label="Total Score">
              <el-input v-model="computedTotalScore" disabled></el-input>
            </el-form-item>
            <el-form-item label="Comment">
              <el-input type="textarea" v-model="gradeForm.comment" autocomplete="off" :disabled="isViewOnly"></el-input>
            </el-form-item>

          </el-form>

          
          <span slot="footer" class="dialog-footer">
            <el-button @click="gradeDialogVisible = false">Cancel</el-button>
            <el-button type="primary" @click="submitGrade" :disabled="isViewOnly">Submit</el-button>
          </span>
        </el-dialog> -->

        <!-- 查看作业详情对话框 -->
        <el-dialog
          title="View Assignment Details"
          v-model="viewDialogVisible"
          width="60%"
          :close-on-click-modal="false"
          :close-on-press-escape="false"
        >
          <el-form :model="gradeForm" label-width="80px" >
            <!-- 学生作业内容 -->
            <el-form-item label="Assignment">
              <el-input type="textarea" v-model="gradeForm.submissionContent" disabled></el-input>
            </el-form-item>

            <!-- 循环展示评价组和每个标准的分数 -->
            <div v-for="group in evaluationGroups" :key="group.name">
              <h3>{{ group.name }}</h3>
              <p>{{ group.description }}</p>
              <div v-for="criterion in group.criteria" :key="criterion.name">
                <el-form-item :label="`${criterion.name} `">
                  <el-input-number
                    v-model="criteriaFeedback[group.name][criterion.name]"
                    :disabled="true"
                    min="0"
                    max="100"
                    label="Score"
                  ></el-input-number>
                  <el-tooltip class="item" effect="dark" :content="criterion.details" placement="top">
                    <Icon icon="mdi:help-circle" class="custom-icon" />
                  </el-tooltip>
                </el-form-item>
              </div>
            </div>

            <!-- 总分 -->
            <el-form-item label="Total Score">
              <el-input v-model="computedTotalScore" disabled></el-input>
            </el-form-item>

            <!-- 评语 -->
            <el-form-item label="Comment">
              <el-input type="textarea" v-model="gradeForm.comment" autocomplete="off" disabled></el-input>
            </el-form-item>

            <span slot="footer" class="dialog-footer">
              <el-button @click="viewDialogVisible = false" >Close</el-button>
            </span>
          </el-form>
        </el-dialog>


      </el-main>
    </el-container>
  </el-container>
  </div>
</template>