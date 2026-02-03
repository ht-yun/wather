<template>
  <view class="container">
    <!-- 近7天数据列表 -->
    <view class="records-list">
      <text class="list-title">近7天记录</text>
      <view v-for="(day, index) in last7DaysData" :key="index" class="day-record-item">
        <view class="day-info">
          <text class="day-date">{{ day.date }}</text>
          <text class="day-week">{{ day.week }}</text>
        </view>
        <view class="day-stats">
          <text class="day-amount">{{ day.amount }} ml</text>
          <text class="day-count">{{ day.count }} 次</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import Vue from 'vue'

export default {
  data() {
    return {
      drinkRecords: []
    }
  },
  computed: {
    // 近7天数据
    last7DaysData() {
      const data = []
      const today = new Date()
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today)
        date.setDate(today.getDate() - i)
        
        const dateString = this.formatDate(date)
        const weekDay = this.getWeekDay(date)
        const dayRecords = this.getDayRecords(dateString)
        
        data.push({
          date: dateString,
          week: weekDay,
          amount: dayRecords.reduce((total, record) => total + record.amount, 0),
          count: dayRecords.length
        })
      }
      
      return data
    }
  },
  onLoad() {
    this.loadData()
  },
  onShow() {
    this.loadData()
  },
  methods: {
    // 加载数据
    loadData() {
      // 加载喝水记录
      const records = uni.getStorageSync('drinkRecords')
      if (records) {
        this.drinkRecords = records
      }
    },
    // 获取某天的记录
    getDayRecords(dateString) {
      return this.drinkRecords.filter(record => {
        const recordDate = new Date(record.time)
        return this.formatDate(recordDate) === dateString
      })
    },
    // 格式化日期
    formatDate(date) {
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      return `${month}/${day}`
    },
    // 获取星期几
    getWeekDay(date) {
      const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      return weekDays[date.getDay()]
    }
  }
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.chart-selector {
  display: flex;
  gap: 10rpx;
  margin-bottom: 20rpx;
}

.chart-type-button {
  flex: 1;
  background-color: #ffffff;
  color: #666666;
  font-size: 24rpx;
  padding: 15rpx;
  border-radius: 16rpx;
  border: 1rpx solid #f0f0f0;
}

.chart-type-button.active {
  background-color: #4CAF50;
  color: #ffffff;
  border-color: #4CAF50;
}

.chart-container {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  height: 400rpx;
}

.records-list {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.list-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
  display: block;
}

.day-record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.day-record-item:last-child {
  border-bottom: none;
}

.day-info {
  flex: 1;
}

.day-date {
  font-size: 24rpx;
  font-weight: 500;
  color: #333333;
  display: block;
}

.day-week {
  font-size: 20rpx;
  color: #666666;
  display: block;
  margin-top: 4rpx;
}

.day-stats {
  text-align: right;
}

.day-amount {
  font-size: 28rpx;
  font-weight: bold;
  color: #4CAF50;
  display: block;
}

.day-count {
  font-size: 20rpx;
  color: #666666;
  display: block;
  margin-top: 4rpx;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .container {
    background-color: #1a1a1a;
  }
  
  .chart-type-button {
    background-color: #2a2a2a;
    border-color: #3a3a3a;
    color: #cccccc;
  }
  
  .chart-container,
  .records-list {
    background-color: #2a2a2a;
    box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.3);
  }
  
  .list-title,
  .day-date {
    color: #ffffff;
  }
  
  .day-week,
  .day-count {
    color: #999999;
  }
  
  .day-record-item {
    border-bottom-color: #3a3a3a;
  }
}
</style>
