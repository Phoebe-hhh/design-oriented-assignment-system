<script src="../assets/scripts/TeacherGrading.js"></script>
<style src="../assets/styles/TeacherGrading.css" scoped></style>
<template>
  <div class="TeacherGrading">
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
          <!-- 面包屑导航 -->
          <div class="breadcrumb">
            <router-link to="" class="breadcrumb-item">
              <Icon icon="mdi:home"  class="custom-icon"/>
              Home
            </router-link>
            <Icon icon="mdi:star"  class="custom-icon"/>
            <span class="breadcrumb-item active">Evaluation Settings</span>
          </div>

          <el-button type="primary" @click="openCreateGroupDialog" class="create-group-btn">Create Evaluation Group</el-button>
          <el-button type="primary" @click="openEditCriteriaDialog" class="edit-criteria-btn">Manage Criteria</el-button>

          <!-- 评价组展示部分 -->
          <el-table :data="evaluationGroups" style="width: 100%" class="evaluation-group-table">
            <el-table-column prop="name" label="Group Name" width="400"></el-table-column>
            <el-table-column prop="criteria" label="Criteria">
              <template #default="scope">
                <ul>
                  <li v-for="(criterion, index) in scope.row.criteria" :key="index">
                    {{ criterion.name }}: {{ criterion.details }}
                  </li>
                </ul>
              </template>
            </el-table-column>
            <el-table-column label="Actions" width="150">
              <template #default="scope">
                <el-button size="mini" @click="openEditGroupDialog(scope.row)">Edit</el-button>
                <el-button size="mini" @click="deleteGroup(scope.row.id)">Delete</el-button>
              </template>
            </el-table-column>
          </el-table>




          <!--新建评价组-->
          <el-dialog v-model="createGroupDialogVisible" width="60%" class="custom-dialog"
            :show-close="false">
            <template #header>
              <div class="dialog-header">
                <span class="dialog-title">Create Evaluation Group</span>
              </div>
            </template>
            <el-form :model="newGroup">

              <div class="dialog-section">
                <div class="section-title">Basic Information</div>
                <div class="form-grid">
                  <el-form-item label="Group Name" class="grid-span-2">
                    <el-input v-model="newGroup.name" placeholder="Please enter group name"></el-input>
                  </el-form-item>
                </div>
              </div>

              <div class="dialog-section">
                <div class="section-title">Criteria</div>

                <!-- 已选择标准（第一行） -->
                <div class="criteria-row">
                  <el-form-item label="Select Criterion">
                    <el-select v-model="newGroup.selectedCriteria" placeholder="Select existing criterion" @change="handleSelectCriteria">
                      <el-option v-for="option in availableCriteria" :key="option.id" :label="option.name" :value="option.name"></el-option>
                    </el-select>
                  </el-form-item>

                  <el-form-item label="Criterion Description">
                    <el-input v-model="newGroup.selectedCriteriaDescription" placeholder="Criterion Description" readonly></el-input>
                  </el-form-item>

                  <el-button @click="removeSelectedCriteria" size="small" type="danger">Delete</el-button>
                </div>

                <!-- 动态行 -->
                <div v-for="(criteria, index) in newGroup.criteriaList" :key="index" class="criteria-row">
                  <el-form-item label="Select Criterion">
                    <el-select
                      v-model="criteria.selectedCriteria"
                      placeholder="Select existing criterion"
                      @change="(value) => handleRowSelect(value, index)"
                    >
                      <el-option v-for="option in availableCriteria" :key="option.id" :label="option.name" :value="option.name"></el-option>
                    </el-select>
                  </el-form-item>

                  <el-form-item label="Criterion Description">
                    <el-input v-model="criteria.selectedCriteriaDescription" placeholder="Criterion Description" readonly></el-input>
                  </el-form-item>

                  <el-button @click="removeCriteriaRow(index)" size="small" type="danger">Delete</el-button>
                </div>

                <el-button class="criteria-action-btn" @click="addCriteriaInGroup">+ Add Existing Criterion</el-button>
                <el-button class="criteria-action-btn" @click="toggleNewCriteria">+ Create New Criterion</el-button>
              </div>

            </el-form>

            <div slot="footer" class="dialog-footer">
              <el-button @click="createGroupDialogVisible = false">Cancel</el-button>
              <el-button type="primary" @click="createGroup">Create</el-button>
            </div>
          </el-dialog>


          <!-- 编辑评价标准 -->
          <el-dialog v-model="editCriteriaDialogVisible" width="60%" class="custom-dialog"
           :show-close="false">
            <template #header>
              <div class="dialog-header">
                <span class="dialog-title">Edit Criteria</span>
              </div>
            </template>
            <el-form :model="editingCriteria">
              <div class="criterion-card" v-for="(criterion, index) in editingCriteria" :key="criterion.id">
                <div class="criterion-card__left">
                  <div class="criterion-name">{{ criterion.name }}</div>
                  <div class="criterion-desc">
                    <el-input
                      v-if="criterion.isEditing"
                      v-model="criterion.description"
                      placeholder="Please enter criterion description"
                    />
                    <span v-else>{{ criterion.description }}</span>
                  </div>
                </div>

                <div class="criterion-card__actions">
                  <el-button v-if="!criterion.isEditing" @click="editCriterion(index)" size="small">Edit</el-button>
                  <el-button v-if="criterion.isEditing" type="primary" @click="saveCriterion(index)" size="small">Save</el-button>
                  <el-button type="danger" @click="removeCriterion(index)" size="small">Delete</el-button>
                </div>
              </div>

              <el-button @click="toggleNewCriteria" class="add-criteria-btn">+ Create New Criterion</el-button>
            </el-form>
          </el-dialog>


        <el-dialog v-model="newCriteriaVisible" width="60%" class="custom-dialog" :show-close="false">
            <template #header>
              <div class="dialog-header">
                <span class="dialog-title">Create New Criterion</span>
              </div>
            </template>
          <el-form :model="newGroup">
            <div class="dialog-section">
              <div class="section-title">Criterion Details</div>
              <div class="form-grid">
                <el-form-item label="Criterion Name" class="grid-span-2">
                  <el-input v-model="newGroup.newCriteriaName" placeholder="Please enter criterion name"></el-input>
                </el-form-item>

                <el-form-item label="Criterion Description" class="grid-span-2">
                  <el-input v-model="newGroup.newCriteriaDescription" type="textarea" placeholder="Please enter criterion description"></el-input>
                </el-form-item>
              </div>
            </div>
          </el-form>

          <div slot="footer" class="dialog-footer">
            <el-button @click="newCriteriaVisible = false">Cancel</el-button>
            <el-button type="primary" @click="addNewCriteria">Create</el-button>
          </div>
        </el-dialog>


          <!--编辑评价组-->
          <!-- 编辑评价组 -->
        <el-dialog v-model="editGroupDialogVisible" width="60%" class="custom-dialog":show-close="false">
            <template #header>
              <div class="dialog-header">
                <span class="dialog-title">Edit Evaluation Group</span>
              </div>
            </template>
          <el-form :model="editingGroup">

            <div class="dialog-section">
              <div class="section-title">Basic Information</div>
              <div class="form-grid">
                <el-form-item label="Evaluation Group Name" class="grid-span-2">
                  <el-input v-model="editingGroup.name" :disabled="!isEditable" placeholder="Please enter evaluation group name"></el-input>
                </el-form-item>

                <el-form-item label="Evaluation Group Description" class="grid-span-2">
                  <el-input v-model="editingGroup.description" :disabled="!isEditable" type="textarea" placeholder="Please enter evaluation group description"></el-input>
                </el-form-item>
              </div>
            </div>

            <div class="dialog-section">
              <div class="section-title">Criteria</div>

              <div v-for="(criteria, index) in editingGroup.criteriaList" :key="index" class="criteria-row">
                <el-form-item label="Select Criterion">
                  <el-select
                    v-model="criteria.selectedCriteria"
                    placeholder="Select existing criterion"
                    :disabled="!isEditable"
                    @change="handleRowSelectEdit($event, index)"
                  >
                    <el-option v-for="option in availableCriteria" :key="option.id" :label="option.name" :value="option.name"></el-option>
                  </el-select>
                </el-form-item>

                <el-form-item label="Criterion Description">
                  <el-input v-model="criteria.selectedCriteriaDescription" placeholder="Criterion Description" readonly></el-input>
                </el-form-item>

                <el-button @click="removeCriteriaRow(index)" size="small" type="danger" :disabled="!isEditable">Delete</el-button>
              </div>

             
              <el-button class="criteria-action-btn" @click="addCriteriaInGroupEdit">+ Add Existing Criterion</el-button>
              <el-button class="criteria-action-btn" @click="toggleNewCriteria">+ Create New Criterion</el-button>

            </div>

          </el-form>

          <div slot="footer" class="dialog-footer">
            <el-button @click="editGroupDialogVisible = false">Cancel</el-button>
            <el-button v-if="isEditable" type="primary" @click="updateGroup">Save</el-button>
            <el-button v-else type="primary" @click="toggleEditMode">Edit</el-button>
          </div>
        </el-dialog>


          
        </el-main>
      </el-container>
    </el-container>

  </div>
</template>