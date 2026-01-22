<script src="../assets/scripts/TScoreDetail.js"></script>
<style src="../assets/styles/TScoreDetail.css" scoped></style>

<template>
      <div class="TScoreDetail">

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
            :to="{ 
              name: 'TeacherCourseDetails', 
              params: { courseId: $route.query.courseId }
            }"
            class="breadcrumb-item"
          >
            <Icon icon="mdi:book-open" class="custom-icon"/>
            Course Details
          </router-link>
          
          <router-link
            :to="{ 
              name: 'TAssigmentsDetail', 
              params: { id: $route.query.assignmentId }, 
              query: { courseId: $route.query.courseId }
            }"
            class="breadcrumb-item"
          >
            <Icon icon="mdi:book-open" class="custom-icon"/>
            Assignment Details
          </router-link>
          <Icon icon="mdi:file-document"  class="custom-icon"/>
          <i class="breadcrumb-item active">Score Distribution</i>
        </div>

        <!-- 作业信息 -->
        <!-- <el-card class="assignment-card">
          <el-button type="text" @click="$router.back()" class="back-button">返回</el-button>
          <el-button type="success" size="mini" @click="downAssignmentFile()">下载</el-button>


          <div class="card-header">
            <h3>{{ assignment.title }}</h3>
            <span class="deadline">截止日期：{{ formatDate(assignment.due_date) }}</span>
          </div>
          <p class="assignment-description">{{ assignment.content }}</p>
        </el-card> -->

        <el-card class="scores-card">
          <el-input
            v-model="search"
            placeholder="Search by name, score, or class"
            prefix-icon="el-icon-search"
            class="search-box"
          ></el-input>
          <el-table
            :data="filteredScores"
            style="width: 100%"
            @sort-change="handleSortChange"
          >
            <!-- 学生姓名 -->
            <el-table-column
              prop="user_name"
              label="User Name"
              sortable="custom"
            ></el-table-column>
            <!-- 班级 -->
            <el-table-column
              prop="class_name"
              label="Class"
              sortable="custom"
            ></el-table-column>

            <!-- 自评列：仅当 grading_methods 包含“自评”时显示 -->
            <el-table-column
              v-if="gradingMethods.includes('自评')"
              prop="self_score"
              label="Self-assessment"
              sortable="custom"
            ></el-table-column>

            <!-- 互评列：仅当 grading_methods 包含“互评”时显示 -->
            <el-table-column
              v-if="gradingMethods.includes('互评')"
              prop="peer_score"
              label="Peer-assessment"
              sortable="custom"
            ></el-table-column>

            <!-- 教师评分列：可根据需要决定是否也要判断包含 '教师评' -->
            <el-table-column
              prop="teacher_score"
              label="Teacher-assessment"
              sortable="custom"
            ></el-table-column>

            <!-- 总分 -->
            <el-table-column
              prop="total_score"
              label="Total Score"
              sortable="custom"
              :formatter="formatScore"
            ></el-table-column>

            <!-- 状态 -->
            <el-table-column
              prop="status"
              label="Status"
              sortable="custom"
              :filters="statusFilters"
              :filter-method="filterStatus"
              filter-placement="bottom-end"
            ></el-table-column>
          </el-table>
        </el-card>



      </el-main>
    </el-container>

  </el-container>
      </div>

</template>


