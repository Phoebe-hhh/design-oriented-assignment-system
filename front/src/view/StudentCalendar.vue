<script src="../assets/scripts/StudentCalendar.js"></script>
<style src="../assets/styles/StudentCalendar.css" scoped></style>
<template>
  <div class="student-home">
    <el-container>
      <!-- 全局页头：系统名称和导航定位 -->
      <el-header class="global-header">
        <div class="system-title">Design-Oriented Assignment Evaluation System</div>
      </el-header>

      <!-- 主体区域 -->
      <el-container>
        <!-- 侧边导航 -->
        <el-aside width="200px" class="nav-aside">
          <el-menu :default-active="activeMenu" class="el-menu-vertical-demo" @select="handleMenuSelect">
          <!-- 首页 -->
          <el-menu-item index="StudentHome" @click="handleMenuSelect('TeacherHome')">
          <Icon icon="mdi:home"  class="custom-icon"/>  <!-- 使用 Icon 组件 -->
          <span>Home</span>
        </el-menu-item>

        <el-menu-item index="StudentCalendar" @click="handleMenuSelect('StudentCalendar')">
          <Icon icon="mdi:calendar"  class="custom-icon"/>  <!-- 使用 Icon 组件 -->
          <span>Calendar</span>
        </el-menu-item>

        <el-menu-item index="StudentCourse" @click="handleMenuSelect('TeacherCourse')">
          <Icon icon="mdi:book-open-page-variant"  class="custom-icon"/>  <!-- 使用 Icon 组件 -->
          <span>My Courses</span>
        </el-menu-item>

        <el-menu-item index="settings" @click="handleMenuSelect('settings')">
          <Icon icon="mdi:settings" class="custom-icon"/>  <!-- 使用 Icon 组件 -->
          <span>Settings</span>
        </el-menu-item>
          </el-menu>
        </el-aside>

        <!-- 主内容区 -->
        <el-main>
          <div class="breadcrumb">
            <router-link to="" class="breadcrumb-item">
              <Icon icon="mdi:home"  class="custom-icon"/>
              Home
            </router-link>
            <Icon icon="mdi:account"  class="custom-icon"/>
            <span class="breadcrumb-item active">Calendar</span>
          </div>

              <el-card class="dashboard-card" shadow="hover">
                
                <full-calendar
                  ref="calendar"
                  :options="calendarOptions"
                  class="custom-calendar"
                ></full-calendar>
              </el-card>
  
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>
