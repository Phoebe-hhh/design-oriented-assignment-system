<script src="../assets/scripts/TeacherSetting.js"></script>
<style src="../assets/styles/TeacherSetting.css" scoped></style>

<template>
    <div class="TeacherSetting">
      <el-container>
      <!-- 全局页头：系统名称和导航定位 -->
      <el-header class="global-header">
        <div class="system-title">Design-Oriented Assignment Evaluation System</div>
        <el-button type="danger" @click="logout" class="logout-button">Log Out</el-button>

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
  
        <!-- 主体内容区域 -->
          <el-main>
            <div class="breadcrumb">
              <router-link to="" class="breadcrumb-item">
                <Icon icon="mdi:home"  class="custom-icon"/>
                Home        
                
              </router-link>
              <Icon icon="mdi:settings"  class="custom-icon"/>

              <span class="breadcrumb-item active">Settings</span>
            </div>
            <!-- 修改密码表单 -->
            <el-card class="settings-card">
              <template #header>
                <div class="card-header">
                  <span>Change Password</span>
                </div>
              </template>
                            
                <el-form class="password-form">
                  <el-form-item>
                    <div class="field-label required">Current Password</div>
                    <el-input type="password" placeholder="Please enter current password" />
                  </el-form-item>

                  <el-form-item>
                    <div class="field-label required">New Password</div>
                    <el-input type="password" placeholder="Please enter new password" />
                  </el-form-item>

                  <el-form-item>
                    <div class="field-label required">Confirm Password</div>
                    <el-input type="password" placeholder="Please confirm new password" />
                  </el-form-item>

                  <div class="form-actions">
                    <el-button type="primary">Change Password</el-button>
                  </div>
                </el-form>

            </el-card>
  
            <!-- 通知设置 -->

          </el-main>
        </el-container>
      </el-container>
    </div>
</template>