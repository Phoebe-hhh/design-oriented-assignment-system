<script src="../assets/scripts/StudentHome.js"></script>
<style src="../assets/styles/StudentHome.css" scoped></style>
<template>
  <div class="student-home">
    <el-container>
      <!-- Global Header -->
      <el-header class="global-header">
        <div class="system-title">Design-Oriented Assignment Evaluation System</div>
      </el-header>

      <!-- Main Layout -->
      <el-container>
        <!-- Sidebar Navigation -->
        <el-aside width="200px" class="nav-aside">
          <el-menu :default-active="activeMenu" class="el-menu-vertical-demo" @select="handleMenuSelect">

            <el-menu-item index="StudentHome" @click="handleMenuSelect('StudentHome')">
              <Icon icon="mdi:home" class="custom-icon" />
              <span>Home</span>
            </el-menu-item>

            <el-menu-item index="StudentCalendar" @click="handleMenuSelect('StudentCalendar')">
              <Icon icon="mdi:calendar" class="custom-icon" />
              <span>Calendar</span>
            </el-menu-item>

            <el-menu-item index="StudentCourse" @click="handleMenuSelect('StudentCourse')">
              <Icon icon="mdi:book-open-page-variant" class="custom-icon" />
              <span>My Courses</span>
            </el-menu-item>

            <el-menu-item index="settings" @click="handleMenuSelect('settings')">
              <Icon icon="mdi:settings" class="custom-icon" />
              <span>Settings</span>
            </el-menu-item>

          </el-menu>
        </el-aside>

        <!-- Main Content -->
        <el-main>
          <!-- Breadcrumb -->
          <div class="breadcrumb">
            <router-link to="" class="breadcrumb-item">
              <Icon icon="mdi:home" class="custom-icon" />
              Home
            </router-link>
            <Icon icon="mdi:account" class="custom-icon" />
            <span class="breadcrumb-item active">Me</span>
          </div>

          <!-- User Info -->
          <div class="user-header">
            <el-avatar :size="60" :src="user.avatar"></el-avatar>
            <div class="user-info">
              <h3>{{ user.name }} ({{ user.studentId }})</h3>
              <p>{{ user.college }} | {{ user.major }}</p>
            </div>
          </div>

          <!-- Statistics -->
          <el-row :gutter="20">
            <!-- Pending Assignments -->
            <el-col :span="8">
              <el-card class="stats-card2" shadow="hover">
                <template #header>
                  <div class="card-header">
                    <span>Pending Assignments</span>
                    <el-tag :type="pendingAssignments.length > 0 ? 'danger' : 'success'">
                      {{ pendingAssignments.length > 0 ? pendingAssignments.length : 'All Completed' }}
                    </el-tag>
                  </div>
                </template>

                <div v-if="pendingAssignments.length > 0">
                  <div
                    v-for="item in pendingAssignments"
                    :key="item.id"
                    class="assignment-item"
                  >
                    <div class="assignment-title">
                      {{ item.course }}: {{ item.title }}
                    </div>
                    <div class="assignment-due">
                      Due: {{ item.dueDate }}
                    </div>
                    <el-progress
                      :percentage="item.progress"
                      :status="item.status"
                    />
                  </div>
                </div>

                <div v-else class="no-assignments">
                  <el-empty description="All assignments have been completed" />
                </div>
              </el-card>
            </el-col>

            <!-- Grade Distribution -->
            <el-col :span="8">
              <el-card class="stats-card" shadow="hover">
                <template #header>
                  <div class="card-header">
                    <span>Grade Distribution</span>
                    <el-tag type="success">GPA {{ user.gpa }}</el-tag>
                  </div>
                </template>
                <div id="scoreChart" style="height: 300px"></div>
              </el-card>
            </el-col>

            <!-- Notifications -->
            <el-col :span="8">
              <el-card class="info-card" shadow="hover">
                <template #header>
                  <div class="card-header">
                    <span>Latest Notifications</span>
                  </div>
                </template>

                <el-timeline>
                  <el-timeline-item
                    v-for="(item, index) in notifications.slice(0, 4)"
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
                    View all notifications →
                  </el-link>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <!-- Calendar & Quick Actions -->
          <el-row :gutter="20" class="mt-20">
            <!-- Course Calendar -->
            <el-col :span="16">
              <el-card class="dashboard-card" shadow="hover">
                <template #header>
                  <div class="card-header">
                    <span>Course Calendar</span>
                  </div>
                </template>

                <full-calendar
                  ref="calendar"
                  :options="calendarOptions"
                  class="custom-calendar"
                />
              </el-card>
            </el-col>

            <!-- Quick Access -->
            <el-col :span="8">
              <el-card class="quick-actions-card" shadow="hover">
                <template #header>
                  <div class="card-header">
                    <span>Quick Access</span>
                  </div>
                </template>

                <div class="action-buttons">
                  <el-button
                    type="primary"
                    class="action-button"
                    @click="checkCourse"
                  >
                    <Icon icon="mdi:pencil" style="font-size: 24px; margin-right: 10px;" />
                    View Courses
                  </el-button>

                  <el-button
                    type="success"
                    class="action-button"
                    @click="checkAssignment"
                  >
                    <Icon icon="mdi:plus-circle" style="font-size: 24px; margin-right: 10px;" />
                    View Assignments
                  </el-button>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <!-- Course Dialog -->
          <el-dialog
            title="View Course"
            v-model="showCourseDialog"
            width="500px"
            @close="closeCourseDialog"
          >
            <el-form>
              <el-form-item label="Select Course">
                <el-select
                  v-model="selectedCourseForDialog"
                  value-key="course.id"
                  placeholder="Please select a course"
                  style="width: 100%"
                  @change="fetchAssignments"
                >
                  <el-option
                    v-for="course in courses"
                    :key="course.course.id"
                    :label="course.course.name"
                    :value="course"
                  />
                </el-select>
              </el-form-item>
            </el-form>

            <template #footer>
              <el-button @click="closeCourseDialog">Cancel</el-button>
              <el-button type="primary" @click="handleGoToCourse">Confirm</el-button>
            </template>
          </el-dialog>

          <!-- Assignment Dialog -->
          <el-dialog
            title="View Assignment"
            v-model="showAssignmentDialog"
            width="500px"
            @close="closeAssignmentDialog"
          >
            <el-form>
              <el-form-item label="Select Course">
                <el-select
                  v-model="selectedCourseForDialog"
                  value-key="course.id"
                  placeholder="Please select a course"
                  style="width: 100%"
                  @change="fetchAssignments"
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

            <template #footer>
              <el-button @click="closeAssignmentDialog">Cancel</el-button>
              <el-button type="primary" @click="handleGoToAssignment">Confirm</el-button>
            </template>
          </el-dialog>

          <!-- All Notifications Dialog -->
          <el-dialog
            v-model="allNotificationsDialogVisible"
            width="600px"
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

            <el-timeline>
              <el-timeline-item
                v-for="(item, index) in notifications"
                :key="index"
                :timestamp="item.timestamp"
                :color="item.color"
                class="notification-timeline"
              >
                <div class="notice-item">
                  <div>{{ item.message }}</div>
                </div>

              </el-timeline-item>
            </el-timeline>

            <template #footer>
              <el-button @click="allNotificationsDialogVisible = false">
                Close
              </el-button>
            </template>
          </el-dialog>

        </el-main>
      </el-container>
    </el-container>
  </div>
</template>
