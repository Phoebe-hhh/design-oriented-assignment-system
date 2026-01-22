<script src="../assets/scripts/TeacherCourse.js"></script>
<style src="../assets/styles/TeacherCourse.css" scoped></style>
<template>
  <div class="TeacherCourse">
    <el-container>
    <!-- 全局页头：系统名称和导航定位 -->
      <el-header class="global-header">
      <div class="system-title">Design-Oriented Assignment Evaluation System</div>
      </el-header>

    <!-- 左侧导航栏 -->
      <el-container>
        <el-aside width="200px" class="nav-aside">
          <el-menu :default-active="activeMenu" class="el-menu-vertical-demo" @select="handleMenuSelect">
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
        <div class="breadcrumb">
          <router-link :to="{ name: 'TeacherHome' }" class="breadcrumb-item">
            <Icon icon="mdi:home"  class="custom-icon"/>
            Home
          </router-link>
          <Icon icon="mdi:book"  class="custom-icon"/>
          <i class="el-icon-house"></i>My Courses 
        </div>
        
          <!-- 顶部标题和搜索框 -->
        <el-header class="course-header">
          <el-row>
            <el-col :span="18">
              <!-- <div class="course-title">我的课程</div> -->
              
              <div class="course-titleinfo">View and manage all your courses</div>
            </el-col>
            <el-col :span="6" class="header-actions">
              <el-input
                v-model="searchQuery"
                placeholder="Search Courses"
                prefix-icon="el-icon-search"
                clearable
              ></el-input>
            </el-col>
          </el-row>
        </el-header>

        <!-- 课程列表 -->
          <el-row :gutter="20">
            <el-col
              v-for="course in filteredCourses"
              :key="course.id"
              :span="6"
              class="course-card-col"
            >
              <el-card class="course-card" shadow="never">
                <div class="course-card-body">
                  <div class="course-header">
                    <div class="course-name">{{ course.name }}</div>
                  </div>

                  <div class="course-description">
                    {{ course.description || 'No description provided for this course.' }}
                  </div>
                </div>

                <div class="course-footer">
                  <el-button
                    type="primary"
                    plain
                    size="small"
                    @click="viewCourseDetails(course.id)"
                  >
                    View Details →
                  </el-button>
                </div>
              </el-card>

            </el-col>
          </el-row>
      </el-main>
      </el-container>
    </el-container>
  </div>
</template>