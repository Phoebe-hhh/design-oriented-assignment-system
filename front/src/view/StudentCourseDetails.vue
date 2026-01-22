<script src="../assets/scripts/StudentCourseDetails.js"></script>
<style src="../assets/styles/StudentCourseDetails.css" scoped></style>
<template>
  <div class="teacher-home">
    <el-container>
      <!-- 全局页头：系统名称和导航定位 -->
      <el-header class="global-header">
        <div class="system-title">Design-Oriented Assignment Evaluation System</div>
        <!-- <el-button type="danger" @click="logout" class="logout-button">退出登录</el-button> -->
      </el-header>

      <el-container>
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
              <span>Setting</span>
            </el-menu-item>
          </el-menu>
        </el-aside>

        <el-main>
          <div class="breadcrumb">
            <router-link :to="{ name: 'StudentHome' }" class="breadcrumb-item">
              <Icon icon="mdi:home"  class="custom-icon"/>
              Home
            </router-link>
            <router-link :to="{ name: 'StudentCourse' }" class="breadcrumb-item">
              <Icon icon="mdi:book"  class="custom-icon"/>
              <i class="el-icon-house"></i>My Courses            
            </router-link>
            <Icon icon="mdi:book-open"  class="custom-icon"/>
            <span class="breadcrumb-item active">Course Details</span>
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
              <el-table
                :data="filteredAssignments"
                :key="tableKey"
                style="width: 100%"
                :default-sort="{ prop: 'start_date', order: 'ascending' }">
                <el-table-column prop="title" label="Title"></el-table-column>
                
                <el-table-column 
                  prop="start_date" 
                  label="Start Date" 
                  sortable 
                  :sort-method="dateSortMethod">
                </el-table-column>
                <el-table-column 
                  prop="due_date" 
                  label="Due Date" 
                  sortable 
                  :sort-method="dateSortMethod">
                </el-table-column>
                <el-table-column 
                  prop="score" 
                  label="Grade" 
                  sortable 
                  :sort-method="scoreSortMethod">
                  <template #default="{ row }">
                    {{ row.score !== undefined ? row.score : '-' }}
                  </template>
                </el-table-column>

                <el-table-column label="Actions" width="120">
                  <template #default="scope">
                    <el-button 
                      type="primary" 
                      size="small" 
                      :disabled="new Date(scope.row.start_date) > new Date()"
                      @click="viewAssignmentDetails(scope.row)">
                      View Detail
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>


            </div>
          </div>
        </el-main>
      </el-container>
    </el-container>

  </div>
</template>