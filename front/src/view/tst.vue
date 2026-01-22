<script src="../assets/scripts/TeacherHome"></script>
<style src="../assets/styles/TeacherHome.css" scoped></style>

<template>
  <div class="teacher-home">
    <!-- 全局页头：系统名称和导航定位 -->
    <el-header class="global-header">
      <div class="system-title">设计型作业评价系统</div>
    </el-header>
    <!-- 左侧导航栏 -->
    <el-container>
      <el-aside width="200px" class="nav-aside">
        <el-menu :default-active="activeMenu" class="el-menu-vertical-demo" @select="handleMenuSelect">
          <el-menu-item index="TeacherHome" @click="handleMenuSelect('TeacherHome')">
            <i class="el-icon-house"></i>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="calendar">
            <i class="el-icon-date"></i>
            <span>通知</span>
          </el-menu-item>
          <el-menu-item index="TeacherCourse" @click="handleMenuSelect('TeacherCourse')">
            <i class="el-icon-notebook-2"></i>
            <span>我的课程</span>
          </el-menu-item>
          <el-menu-item index="settings" @click="handleMenuSelect('settings')" >
            <i class="el-icon-setting"></i>
            <span>设置</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 主要内容区域 -->
      <el-container>
        <!-- <el-header class="course-header">
          <el-row>
            <el-col :span="18">
              <div class="course-title">教师主页</div>
              <div class="course-description">管理作业评分与通知</div>
            </el-col>
            <el-col :span="6" class="header-actions">
              <el-button type="primary" >发布课程通知</el-button>
            </el-col>
          </el-row>
        </el-header> -->

        <!-- 主要内容区域 -->
        <el-main>
          <!--面包屑导航栏-->
          <div class="breadcrumb">
            <router-link to="" class="breadcrumb-item">
              <i class="el-icon-house"></i>
              首页
            </router-link>
            <span class="breadcrumb-item active">个人中心</span>
          </div>

          <!-- 待批改作业概览 -->
          <el-card class="info-card" shadow="hover">
            <div class="info-header">
              <span>批改进度</span>
            </div>
            <el-row>
              <el-col :span="12">
                <div class="info-content">
                  <span class="info-number">{{ totalpendingAssignmentsCount }}</span>
                  <span class="info-label">待批改作业</span>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="info-content text-right">
                  <span class="info-number">{{ totalgradedAssignmentsCount }}</span>
                  <span class="info-label">已批改作业</span>
                </div>
              </el-col>
            </el-row>
            <div style="margin-top: 16px;">
              <!-- 使用 Math.round 使得进度条百分比为整数 -->
              <el-progress :percentage="Math.round(gradingProgress)" status="active"></el-progress>
            </div>
            <div class="progress-footer">
              <span>当前评分进度：{{gradingProgress}}%</span>
              <!-- 如果需要查看详细进度，可添加按钮及对应逻辑 -->
            </div>
          </el-card>

          <!-- 作业评价统计（略） -->
          <el-card class="info-card" shadow="hover">
            <div class="info-header">
              <span>作业评价统计</span>
              <el-alert v-if="errorMessage" :title="errorMessage" type="error" show-icon />
              <el-select v-model="selectedCourse" placeholder="选择课程" value-key="course.id" @change="handleCourseChange">
                <el-option
                  v-for="course in courses"
                  :key="course.course.id"
                  :label="course.course.name"
                  :value="course"
                ></el-option>
              </el-select>
            </div>
            <el-row>
              <el-col :span="12">
                <div class="info-content">
                  <span class="info-number">{{ averageScore }}</span>
                  <span class="info-label">平均分</span>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="info-content text-right">
                  <span class="info-number">{{ totalAssignments }}</span>
                  <span class="info-label">作业总数</span>
                </div>
              </el-col>
            </el-row>
            <!-- 作业评分折线图 -->
            <div class="chart-container">
              <el-row>
                <el-col :span="24">
                  <div id="scoreChart" style="height: 400px;"></div>
                </el-col>
              </el-row>
            </div>
          </el-card>

          <!-- 最新通知 -->
          <el-card class="info-card" shadow="hover">
            <div class="info-header">
              <span>最新通知</span>
            </div>
            <div class="info-body">
              <el-timeline>
                <el-timeline-item
                  v-for="(item, index) in notifications"
                  :key="index"
                  :timestamp="item.timestamp"
                  :color="item.color"
                >
                  {{ item.content }}
                </el-timeline-item>
              </el-timeline>
            </div>
            <div class="progress-footer">
              <el-link>查看全部通知</el-link>
            </div>
          </el-card>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>