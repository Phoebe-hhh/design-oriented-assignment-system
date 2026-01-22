<script src="../assets/scripts/TeacherCourseDetails.js"></script>
<style src="../assets/styles/TeacherCourseDetails.css" scoped></style>
<template>
  <div class="teacher-home">
    <el-container>
      <!-- 全局页头：系统名称和导航定位 -->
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

        <el-main>
          <div class="breadcrumb">
            <router-link :to="{ name: 'TeacherHome' }" class="breadcrumb-item">
              <Icon icon="mdi:home"  class="custom-icon"/>Home
            </router-link>
            <router-link :to="{ name: 'TeacherCourse' }" class="breadcrumb-item">
              <Icon icon="mdi:book"  class="custom-icon"/>
              <i class="el-icon-house"></i>My Courses
            </router-link>
            <Icon icon="mdi:book-open"  class="custom-icon"/>
            <i class="breadcrumb-item active">Course Details</i>
          </div>
          
          <div class="course-details">
            <div class="module-header">
            <div>
              <div class="module-title">Assignment Management</div>
              <div class="module-desc">
                Manage all assignments for this course in one place. 
                Create new assignments, track their status, and review submission deadlines efficiently.
              </div>
            </div>
            <div class="module-title">
              {{ assignments.title }}
            </div>
            <div class="module-actions">
              <el-button type="default" @click="goBack">Back</el-button>
              <el-button type="primary" @click="openAssignmentDialog">
                Create Assignment
              </el-button>
            </div>
          </div>

            <div class="module-title">
              {{ assignments.title }}
            </div>
            <div class="filter-bar">
              <el-radio-group v-model="filterStatus" @change="filterAssignments">
                <el-radio-button label="All"></el-radio-button>
                <el-radio-button label="Not Started"></el-radio-button>
                <el-radio-button label="In Progress"></el-radio-button>
                <el-radio-button label="Closed"></el-radio-button>
              </el-radio-group>
            </div>

            <div class="assignment-list">
              <el-table :data="filteredAssignments" :key="tableKey" style="width: 100%">
                <el-table-column prop="title" label="Title"></el-table-column>
                <el-table-column prop="start_date" label="Start Date"></el-table-column>

                <el-table-column prop="due_date" label="Due Date"></el-table-column>
                <el-table-column label="Actions">
                  <template #default="scope">
                    <el-button type="primary" size="small" @click="viewAssignmentDetails(scope.row.id)">View Details</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-main>
      </el-container>
    </el-container>

    <!-- 布置作业弹窗 -->
      <el-dialog
        v-model="assignmentDialogVisible"
        width="40%"
        class="create-assignment-dialog"
        :show-close="false"
      >
      <template #header>
        <div class="card-header">
          <span>Create Assignment</span>
        </div>
      </template>
        <!-- Scrollable body -->
        <div class="dialog-body-scroll">
          <el-form :model="assignmentForm" label-position="top">

            <!-- Section 1: Assignment Info -->
            <div class="form-section">
              <div class="section-title">Assignment Information</div>

              <el-form-item label="Title">
                <el-input v-model="assignmentForm.title" />
              </el-form-item>

              <el-form-item label="Description">
                <el-input
                  type="textarea"
                  v-model="assignmentForm.content"
                  rows="3"
                />
              </el-form-item>
            </div>

            <el-divider />

            <!-- Section 2: Evaluation Settings -->
            <div class="form-section">
              <div class="section-title">Evaluation Settings</div>

              <el-form-item label="Evaluation Group">
                <el-select v-model="assignmentForm.criteriagroupId" style="width: 100%">
                  <el-option label="- None -" value="none" />
                  <el-option
                    v-for="group in criteriagroups"
                    :key="group.id"
                    :label="group.title"
                    :value="group.id"
                  />
                </el-select>
              </el-form-item>

              <div
                v-if="assignmentForm.criteriagroupId !== 'none'"
                class="section-link"
                @click="viewCriteriagroupDetails"
              >
                View Evaluation Group Details
              </div>
            </div>

            <el-divider />

            <!-- Section 3: Grading Strategy -->
            <div class="form-section">
              <div class="section-title">Grading Strategy</div>

              <el-checkbox-group
                v-model="assignmentForm.gradingMethods"
                @change="updateGradingPercentage"
              >
                <el-checkbox label="Self-assessment" />
                <el-checkbox label="Peer-assessment" />
              </el-checkbox-group>

              <div
                v-for="method in assignmentForm.gradingMethods"
                :key="method"
                class="weight-row"
              >
                <span class="weight-label">{{ method }}</span>
                <el-input v-model="assignmentForm.gradingPercentage[method]">
                  <template #append>%</template>
                </el-input>
              </div>

              <div class="weight-row readonly">
                <span class="weight-label">Instructor</span>
                <el-input :value="teacherGradingPercentage" disabled>
                  <template #append>%</template>
                </el-input>
              </div>
            </div>

            <el-divider />

            <!-- Section 4: Schedule & Materials -->
            <div class="form-section">
              <div class="section-title">Schedule & Materials</div>

              <el-form-item label="Start Time">
                <el-date-picker
                  v-model="assignmentForm.startDate"
                  type="datetime"
                  style="width: 100%"
                />
              </el-form-item>

              <el-form-item label="Due Time">
                <el-date-picker
                  v-model="assignmentForm.dueDate"
                  type="datetime"
                  style="width: 100%"
                />
              </el-form-item>

              <div class="upload-block">
                <div class="block-label">Attachments</div>

                <el-upload
                  action="http://localhost:3000/api/upload" 
                  :file-list="assignmentForm.files" 
                  :on-success="handleUploadSuccess" 
                  :on-error="handleUploadError" 
                  :before-upload="beforeUpload" 
                  multiple 
                  :limit="3" name="files"
                >
                  <el-button type="primary">Upload Files</el-button>
                </el-upload>

                <div class="upload-tip">
                  Supports PDF / Word / PPT files. Max 10MB per file, up to 3 files.
                </div>
              </div>
            </div>

          </el-form>
        </div>

        <!-- Footer -->
        <template #footer>
          <el-button @click="assignmentDialogVisible = false">Cancel</el-button>

          <el-tooltip
            v-if="!isFormValid"
            :content="errorMessage.tooltip"
            placement="top"
          >
            <span>
              <el-button type="primary" disabled>Submit</el-button>
            </span>
          </el-tooltip>

          <el-button
            v-else
            type="primary"
            @click="submitAssignment"
          >
            Submit
          </el-button>
        </template>
      </el-dialog>

      <el-dialog title="Evaluation Group Details" 
      v-model="criteriagroupDialogVisible" width="50%" > 
      <p v-if="criteriagroupDetails"> <strong>Group Title:</strong> {{ criteriagroupDetails.title }} </p>
     <p v-if="criteriagroupDetails"> <strong>Description:</strong> {{ criteriagroupDetails.description }} </p> 
     <p v-if="criteriagroupDetails"> <strong>Evaluation Criteria:</strong> 
      <ul> 
        <li v-for="(criteria, index) in criteriagroupDetails.criteria" :key="index"> <strong>{{ criteria.name }}:</strong> {{ criteria.description }} </li> </ul> </p> 
        <el-button @click="criteriagroupDialogVisible = false">Close</el-button> 
      
      </el-dialog>


  </div>
</template>