import { jwtDecode } from 'jwt-decode';  // 使用命名导入 
import axios from 'axios';
import dayjs from 'dayjs';
export default {
    data() {
        return {
          createGroupDialogVisible: false,
          newGroup: {
            name: "",
            selectedCriteria: null,
            selectedCriteriaDescription: "",
            criteriaList: [],
            newCriteriaName: "",
            newCriteriaDescription: "",
            description: "", // 新增字段

          },
          availableCriteria: [], // 存储从 getDetailCriteria 获取的标准
          evaluationGroups: [], // 存储从 getCriteria 获取的标准组
          newCriteriaVisible: false,
          editCriteriaDialogVisible: false, // 控制编辑评价标准对话框
          editingCriteria: [], // 当前编辑的标准
          loggedInUserId:[],
          editGroupDialogVisible:false,
          isEditable: false, // 控制是否可编辑
          editingGroup: {},
          
        };
      },
      methods: {

        handleMenuSelect(index) {
          if (index === 'TeacherCourse') {
            this.$router.push({ name: 'TeacherCourse' });
          } else if (index === 'TeacherHome') {
            this.$router.push({ name: 'TeacherHome' });
          }else if(index === 'TeacherGrading'){
            this.$router.push({name: 'TeacherGrading'});
          }
           else if (index === 'settings') {
            this.$router.push({ name: 'settings' });
          }else if(index === 'TeacherCalendar') {
            this.$router.push({ name: 'TeacherCalendar' });
          }
        },
        // 从后端获取标准组数据
        fetchEvaluationGroups() {
            fetch( `http://localhost:3000/api/getCriteria?teacher_id=${this.loggedInUserId}`)
              .then(response => response.json())
              .then(data => {
                console.log("标准组数据：", data); // 打印数据，查看是否正确获取
          
                this.evaluationGroups = data.map(group => ({
                  id: group.id,
                  name: group.title, // 标准组的名称
                  description: group.description, // 标准组描述
                  criteria: group.criteria.map(criterion => ({
                    id: criterion.id,
                    name: criterion.name,
                    details: criterion.description,
                  }))
                }));
          
                console.log("解析后的标准组数据：", this.evaluationGroups);
              })
              .catch(error => {
                console.error("获取标准组数据失败", error);
              });
        },
        // 从后端获取具体标准数据
        fetchCriteria() {
            fetch( `http://localhost:3000/api/getDetailCriteria?teacher_id=${this.loggedInUserId}`)
              .then(response => response.json())
              .then(data => {
                console.log("标准数据：", data); // 打印数据，查看是否正确获取
          
                // 直接将后端返回的数据赋值给 availableCriteria
                this.availableCriteria = data;
          
                // 更新编辑标准部分（同步更新）
                this.editingCriteria = [...this.availableCriteria];
          
                console.log("格式化后的标准数据：", this.availableCriteria); // 打印格式化后的数据
              })
              .catch(error => {
                console.error("获取标准数据失败", error);
              });
          },  

        //标准组部分
        //创建标准组的dialog
        openCreateGroupDialog() {
            this.createGroupDialogVisible = true;
        },
        // 新增删除行的方法
        removeCriteriaRow(index) {
            this.newGroup.criteriaList.splice(index, 1);
        },
        //标准组中新建标准框
        toggleNewCriteria() {
          this.newCriteriaVisible = !this.newCriteriaVisible;
        },
          // 删除已选择的标准
        removeSelectedCriteria() {
            this.newGroup.selectedCriteria = null;
            this.newGroup.selectedCriteriaDescription = "";
        },
        // 当选择了标准时，自动填充标准描述
        // 修改原来的选择处理（针对第一个选择框）
        handleSelectCriteria(value) {
            const selected = this.availableCriteria.find(item => item.name === value);
            if (selected) {
            this.newGroup.selectedCriteriaDescription = selected.description;
            }
        },
        // 标准组中添加已有的标准
        // 添加新的标准行时初始化字段
        addCriteriaInGroup() {
            this.newGroup.criteriaList.push({ 
            selectedCriteria: null,
            selectedCriteriaDescription: "" 
            });
        },
        // 处理动态行的选择变化
        handleRowSelect(value, index) {
            const selected = this.availableCriteria.find(item => item.name === value);
            if (selected) {
            this.newGroup.criteriaList[index].selectedCriteriaDescription = selected.description;
            }
        },
        // 创建评价组
        createGroup() {
            // 收集所有选择的标准ID
            const criteriaIds = [];
        
            // 处理第一个选择的标准（固定行）
            if (this.newGroup.selectedCriteria) {
            const selectedCriterion = this.availableCriteria.find(
                c => c.name === this.newGroup.selectedCriteria
            );
            if (selectedCriterion) {
                criteriaIds.push(selectedCriterion.id);
            }
            }
        
            // 处理动态添加的标准行
            this.newGroup.criteriaList.forEach(criteria => {
            if (criteria.selectedCriteria) {
                const selected = this.availableCriteria.find(
                c => c.name === criteria.selectedCriteria
                );
                if (selected) {
                criteriaIds.push(selected.id);
                }
            }
            });
        
            // 如果没有选择任何标准
            if (criteriaIds.length === 0) {
            this.$message.error("请至少选择一个评价标准！");
            return;
            }
        
            // 发送请求到后端
            axios.post('http://localhost:3000/api/insertCriteriaGroup', {
            title: this.newGroup.name,
            description: this.newGroup.description, // 需要在前端添加这个字段
            criteria_ids: criteriaIds,
            teacher_id: this.loggedInUserId
            })
            .then(response => {
            if (response.data.message === "标准组创建成功") {
                this.$message.success("标准组创建成功！");
                
                // 刷新标准组列表
                this.fetchEvaluationGroups();
                
                // 关闭对话框并重置表单
                this.createGroupDialogVisible = false;
                this.resetNewGroup();
            } else {
                this.$message.error("创建标准组失败！");
            }
            })
            .catch(error => {
            console.error("创建标准组失败", error);
            this.$message.error("创建标准组时发生错误");
            });
        },
        // 打开编辑评价组对话框
        openEditGroupDialog(group) {
            // 克隆要编辑的标准组数据，并确保其包含所有数据
            this.editingGroup = { 
                id: group.id,
                name: group.name, 
                description: group.description, 
                criteriaList: group.criteria.map(criterion => ({
                    selectedCriteria: criterion.name,
                    selectedCriteriaDescription: criterion.details || "" // 如果没有描述，默认空字符串
                }))
            };
            this.isEditable = false; // 默认不可编辑
            console.log("编辑的评价组", this.editingGroup);  // 打印看一下数据是否正确
            this.editGroupDialogVisible = true;  // 打开对话框
        },
        // 新增删除行的方法
        removeCriteriaRow(index) {
            this.editingGroup.criteriaList.splice(index, 1);
        },
        handleRowSelectEdit(value, index) {
            const selected = this.availableCriteria.find(item => item.name === value);
            if (selected) {
              // 确保 selectedCriteriaDescription 存在
              if (!this.editingGroup.criteriaList[index].selectedCriteriaDescription) {
                this.editingGroup.criteriaList[index].selectedCriteriaDescription = "";
              }
              this.editingGroup.criteriaList[index].selectedCriteriaDescription = selected.description;
            }
        },          
        // 修改编辑模式，允许编辑
        toggleEditMode() {
            this.isEditable = !this.isEditable;
        },

        addCriteriaInGroupEdit() {
            this.editingGroup.criteriaList.push({
              selectedCriteria: null,
              selectedCriteriaDescription: ""  // 初始化为空字符串
            });
        },
         // 更新评价组
        updateGroup() {
            const criteriaIds = [];
    
            // 收集所有选择的标准ID
            this.editingGroup.criteriaList.forEach((criteria) => {
            if (criteria.selectedCriteria) {
                const selected = this.availableCriteria.find(
                (c) => c.name === criteria.selectedCriteria
                );
                if (selected) {
                criteriaIds.push(selected.id);
                }
            }
            });
            console.log("选择的标准",)
            // 如果没有选择任何标准
            if (criteriaIds.length === 0) {
            this.$message.error("请至少选择一个评价标准！");
            return;
            }
    
            // 发送请求到后端
            axios
            .put("http://localhost:3000/api/updateCriteriaGroup", {
                id: this.editingGroup.id,
                title: this.editingGroup.name,
                description: this.editingGroup.description,
                criteria_ids: criteriaIds,
                teacher_id: this.loggedInUserId,
            })
            .then((response) => {
                console.log("response",response);
                if (response.data.message === "评价组更新成功") {
                this.$message.success("评价组更新成功！");
                this.fetchEvaluationGroups(); // 刷新标准组列表
                this.editGroupDialogVisible = false; // 关闭对话框
                } else {
                this.$message.error("更新标准组失败！");
                }
            })
            .catch((error) => {
                console.error("更新标准组失败", error);
                this.$message.error("更新标准组时发生错误");
            });
        },



        // 重置表单方法
        resetNewGroup() {
            this.newGroup = {
            name: "",
            description: "", // 新增描述字段
            selectedCriteria: null,
            selectedCriteriaDescription: "",
            criteriaList: [],
            newCriteriaName: "",
            newCriteriaDescription: ""
            };
            this.newCriteriaVisible = false;
        },
        // 删除评价组
        deleteGroup(groupId) {
            // 向后端发送删除请求
            axios.delete('http://localhost:3000/api/deleteCriteriaGroup', {
              data: {
                id: groupId,  // 传递评价组的id
                teacher_id: this.loggedInUserId  // 传递教师ID
              }
            })
            .then(response => {
              if (response.data.message === "评价组删除成功") {
                this.$message.success("评价组删除成功");
                
                // 刷新标准组列表
                this.fetchEvaluationGroups();  // 获取更新后的评价组数据
              } else {
                this.$message.error("删除评价组失败！");
              }
            })
            .catch(error => {
              console.error("删除评价组失败", error);
              this.$message.error("评价组正在使用，无法删除");
            });
        },


        
        // 新建评价标准
        addNewCriteria() {
            if (this.newGroup.newCriteriaName && this.newGroup.newCriteriaDescription) {
            // 检查标准名称是否重复
            const isDuplicate = this.availableCriteria.some(item => item.name === this.newGroup.newCriteriaName);
            if (isDuplicate) {
                this.$message.error("该标准名称已存在，请选择其他名称！");
                return;
            }

            // 调用后端接口插入新标准
            fetch("http://localhost:3000/api/insertCriteria", {
                method: "POST",
                headers: {
                "Content-Type": "application/json",
                },
                body: JSON.stringify({
                name: this.newGroup.newCriteriaName,
                description: this.newGroup.newCriteriaDescription,
                teacher_id: this.loggedInUserId,  // 将 teacher_id 传递到后端
                }),
            })
                .then((response) => response.json())
                .then((data) => {
                if (data.message === "评价标准创建成功") {
                    // 临时生成一个ID，后端应返回实际ID
                    const newCriteria = {
                    id: Date.now(),
                    name: this.newGroup.newCriteriaName,
                    description: this.newGroup.newCriteriaDescription,
                    teacher_id: this.loggedInUserId,  // 保证本地数据与后端一致
                    };
                    this.availableCriteria.push(newCriteria); // 添加新标准到 availableCriteria

                    // 刷新编辑标准部分（同步更新）
                    this.editingCriteria.push(newCriteria); // 同步更新 editingCriteria，用于第一个对话框

                    // 显示成功消息
                    this.$message.success("标准创建成功！");

                    // 清空输入框
                    this.newGroup.newCriteriaName = "";
                    this.newGroup.newCriteriaDescription = "";
                    this.newCriteriaVisible = false; // 隐藏新建标准输入框
                } else {
                    this.$message.error("标准插入失败！");
                }
                })
                .catch((error) => {
                console.error("创建标准失败", error);
                this.$message.error("创建标准时发生错误，请重试！");
                });
            } else {
            this.$message.error("请填写标准名称和描述！");
            }
        },    
        

        // 具体标准部分
        // 打开编辑标准对话框
        openEditCriteriaDialog() {
            this.editingCriteria = [...this.availableCriteria]; // 克隆 availableCriteria 数据进行编辑
            this.editCriteriaDialogVisible = true;
        },

        // 编辑某一行标准
        editCriterion(index) {
            this.editingCriteria[index].isEditing = true; // 开始编辑该标准
        },
        // 添加新标准行
        addNewCriterion() {
            this.editingCriteria.push({ id: null, name: '', description: '' });
        },

        // 删除某一行标准
        removeCriterion(index) {
            const criterionToDelete = this.editingCriteria[index];
            
            fetch("http://localhost:3000/api/deleteCriteria", {
              method: "DELETE",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                name: criterionToDelete.name,  // 根据 name 删除
                teacher_id: this.loggedInUserId
              }),
            })
            .then((response) => response.json())
            .then((data) => {
              if (data.message === "评价标准删除成功") {
                this.editingCriteria.splice(index, 1); // 删除该标准
                this.$message.success("评价标准删除成功");

              } else {
                this.$message.error("标准删除失败！");
              }
            })
            .catch((error) => {
              console.error("删除标准失败", error);
            });
        },
        // 保存已编辑的标准
        saveCriterion(index) {
            // 只更新 description 字段
            const updatedCriterion = this.editingCriteria[index];
            fetch("http://localhost:3000/api/updateCriteria", {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                name: updatedCriterion.name,  // 根据 name 查找
                description: updatedCriterion.description,
              }),
            })
            .then((response) => response.json())
            .then((data) => {
              if (data.message === "评价标准描述更新成功") {
                this.editingCriteria[index].isEditing = false; // 关闭编辑模式
                this.$message.success("评价标准描述更新成功");
              } else {
                this.$message.error("标准更新失败！");
              }
            })
            .catch((error) => {
              console.error("更新标准失败", error);
            });
        },
        
      },
      mounted() {
        const token = localStorage.getItem('token');
        if (token) {
            const decodedToken = jwtDecode(token);  // 解码 token
            this.loggedInUserId = decodedToken.id;  // 提取用户 ID
        }
        console.log("teacherId",this.loggedInUserId)  // 从 localStorage 获取教师 ID
        this.fetchEvaluationGroups(); // 获取标准组数据
        this.fetchCriteria(); // 获取具体标准数据

      }
      
};