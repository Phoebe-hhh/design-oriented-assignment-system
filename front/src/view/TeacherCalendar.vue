<script src="../assets/scripts/TeacherCalendar"></script>
<style src="../assets/styles/TeacherCalendar.css" scoped></style>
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
          <router-link :to="{ name: 'TeacherHome' }" class="breadcrumb-item">
            <Icon icon="mdi:home"  class="custom-icon"/>
            Home
          </router-link>
          <Icon icon="mdi:calendar"  class="custom-icon"/>
          <span class="breadcrumb-item active">Course Calendar</span>
        </div>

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
        
      </el-main>
    </el-container>
  </div>
</template>
