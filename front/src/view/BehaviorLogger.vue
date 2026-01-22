<template>
  <div>
    <h3>行为日志采集</h3>
    <p>该功能会采集你的页面停留时长、滚动情况等行为数据，并将数据发送到后端。</p>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'BehaviorLogger',
  data() {
    return {
      userId: 1, // 假设的用户ID
      courseId: 101, // 假设的课程ID
      assignmentId: 202, // 假设的作业ID
    };
  },
  mounted() {
    this.startBehaviorTracking();
  },
  methods: {
    // 启动行为追踪
    startBehaviorTracking() {
      // 页面焦点变化
      document.addEventListener('visibilitychange', this.handleVisibilityChange);

      // 页面滚动采样（每 15 秒记录一次）
      setInterval(() => {
        this.trackScroll();
      }, 15000);

      // 每 30 秒记录一次有效阅读时长
      setInterval(() => {
        this.trackReadingTime();
      }, 30000);
    },

    // 页面焦点变化时
    handleVisibilityChange() {
      if (document.hidden) {
        this.sendBehaviorData('blur', { timeSpent: Date.now() - this.pageStartTime });
      } else {
        this.pageStartTime = Date.now();
        this.sendBehaviorData('focus');
      }
    },

    // 记录页面滚动数据
    trackScroll() {
      const scrollY = window.scrollY;
      this.sendBehaviorData('scroll', { scrollY });
    },

    // 记录有效阅读时长（每次页面停留时，计算差值）
    trackReadingTime() {
      const timeSpent = Date.now() - this.pageStartTime;
      this.sendBehaviorData('reading_time', { timeSpent });
    },

    // 发送行为数据到后端
    sendBehaviorData(eventType, eventData = {}) {
      axios.post('/api/behavior/behavior', {
        userId: this.userId,
        courseId: this.courseId,
        assignmentId: this.assignmentId,
        eventType: eventType,
        eventData: eventData,
      })
      .then(response => {
        console.log('行为数据已保存', response.data);
      })
      .catch(error => {
        console.error('保存行为数据时发生错误', error);
      });
    }
  },
};
</script>

<style scoped>
/* 添加样式 */
p {
  font-size: 16px;
  color: #666;
}
</style>
