<template>
  <view class="container">
    <!-- 喝水进度条 -->
    <view class="progress-section">
      <view class="progress-header">
        <text class="progress-title">今日喝水进度</text>
        <text class="progress-value">{{ todayAmount }} / {{ userSettings.dailyGoal }} ml</text>
      </view>
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPercentage + '%' }"></view>
      </view>
      <view class="progress-stats">
        <view class="stat-item">
          <text class="stat-label">已喝次数</text>
          <text class="stat-value">{{ todayRecords.length }}</text>
        </view>
        <view class="stat-item">
          <text class="stat-label">剩余目标</text>
          <text class="stat-value">{{ remainingAmount }} ml</text>
        </view>
      </view>
    </view>

    <!-- 快速记录按钮 -->
    <view class="quick-actions">
      <button class="drink-button" @click="recordDrink(userSettings.singleAmount)">
        <text class="drink-button-text">+{{ userSettings.singleAmount }}ml</text>
        <text class="drink-button-subtext">快速记录</text>
      </button>
      <button class="custom-button" @click="showCustomAmountModal">
        <text class="custom-button-text">自定义</text>
      </button>
    </view>

    <!-- 今日记录列表 -->
    <view class="records-section">
      <text class="section-title">今日记录</text>
      <view class="records-list">
        <view v-for="(record, index) in todayRecords" :key="index" class="record-item">
          <view class="record-info">
            <text class="record-time">{{ formatTime(record.time) }}</text>
            <text class="record-amount">{{ record.amount }} ml</text>
          </view>
          <button class="delete-button" @click="deleteRecord(index)">
            <text class="delete-button-text">删除</text>
          </button>
        </view>
        <view v-if="todayRecords.length === 0" class="empty-state">
          <text class="empty-text">暂无记录，开始喝水吧！</text>
        </view>
      </view>
    </view>

    <!-- 自定义喝水量弹窗 -->
    <uni-popup ref="customAmountPopup" type="center">
      <view class="popup-content">
        <text class="popup-title">自定义喝水量</text>
        <view class="input-section">
          <input type="number" v-model="customAmount" placeholder="请输入喝水量（ml）" class="amount-input" />
        </view>
        <view class="popup-buttons">
          <button class="popup-button cancel" @click="closeCustomAmountModal">取消</button>
          <button class="popup-button confirm" @click="confirmCustomAmount">确认</button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
export default {
  data() {
    return {
      userSettings: {
        dailyGoal: 2000,
        singleAmount: 200
      },
      drinkRecords: [],
      customAmount: 200
    }
  },
  computed: {
    // 计算今日记录
    todayRecords() {
      const today = new Date().toDateString()
      return this.drinkRecords.filter(record => {
        const recordDate = new Date(record.time).toDateString()
        return recordDate === today
      })
    },
    // 计算今日喝水总量
    todayAmount() {
      return this.todayRecords.reduce((total, record) => total + record.amount, 0)
    },
    // 计算剩余目标量
    remainingAmount() {
      const remaining = this.userSettings.dailyGoal - this.todayAmount
      return remaining > 0 ? remaining : 0
    },
    // 计算进度百分比
    progressPercentage() {
      const percentage = (this.todayAmount / this.userSettings.dailyGoal) * 100
      return Math.min(percentage, 100)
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
      // 加载用户设置
      const settings = uni.getStorageSync('userSettings')
      if (settings) {
        this.userSettings = settings
      }
      
      // 加载喝水记录
      const records = uni.getStorageSync('drinkRecords')
      if (records) {
        this.drinkRecords = records
      }
    },
    // 记录喝水
    recordDrink(amount) {
      const newRecord = {
        id: Date.now(),
        amount: amount,
        time: new Date().toISOString()
      }
      
      this.drinkRecords.unshift(newRecord)
      uni.setStorageSync('drinkRecords', this.drinkRecords)
      uni.showToast({
        title: '记录成功',
        icon: 'success'
      })
    },
    // 显示自定义喝水量弹窗
    showCustomAmountModal() {
      if (this.$refs.customAmountPopup) {
        this.$refs.customAmountPopup.open()
      } else {
        // 使用uni.showModal作为备选方案
        uni.showModal({
          title: '自定义喝水量',
          content: '请输入喝水量（ml）',
          editable: true,
          placeholderText: '200',
          success: (res) => {
            if (res.confirm) {
              const amount = parseInt(res.content)
              if (amount > 0) {
                this.recordDrink(amount)
              } else {
                uni.showToast({
                  title: '请输入有效数值',
                  icon: 'none'
                })
              }
            }
          }
        })
      }
    },
    // 关闭自定义喝水量弹窗
    closeCustomAmountModal() {
      if (this.$refs.customAmountPopup) {
        this.$refs.customAmountPopup.close()
      }
    },
    // 确认自定义喝水量
    confirmCustomAmount() {
      const amount = parseInt(this.customAmount)
      if (amount > 0) {
        this.recordDrink(amount)
        this.closeCustomAmountModal()
      } else {
        uni.showToast({
          title: '请输入有效数值',
          icon: 'none'
        })
      }
    },
    // 删除记录
    deleteRecord(index) {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这条记录吗？',
        success: (res) => {
          if (res.confirm) {
            this.todayRecords.splice(index, 1)
            uni.setStorageSync('drinkRecords', this.drinkRecords)
            uni.showToast({
              title: '删除成功',
              icon: 'success'
            })
          }
        }
      })
    },
    // 格式化时间
    formatTime(timeString) {
      const date = new Date(timeString)
      const hours = date.getHours().toString().padStart(2, '0')
      const minutes = date.getMinutes().toString().padStart(2, '0')
      return `${hours}:${minutes}`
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

.progress-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.progress-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.progress-value {
  font-size: 28rpx;
  color: #4CAF50;
  font-weight: 500;
}

.progress-bar {
  width: 100%;
  height: 20rpx;
  background-color: #f0f0f0;
  border-radius: 10rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}

.progress-fill {
  height: 100%;
  background-color: #4CAF50;
  border-radius: 10rpx;
  transition: width 0.3s ease;
}

.progress-stats {
  display: flex;
  justify-content: space-around;
  padding-top: 20rpx;
  border-top: 1rpx solid #f0f0f0;
}

.stat-item {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 24rpx;
  color: #666666;
  margin-bottom: 8rpx;
}

.stat-value {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.quick-actions {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.drink-button {
  flex: 2;
  background-color: #4CAF50;
  color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.drink-button-text {
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.drink-button-subtext {
  font-size: 24rpx;
}

.custom-button {
  flex: 1;
  background-color: #ffffff;
  color: #4CAF50;
  border: 2rpx solid #4CAF50;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.custom-button-text {
  font-size: 28rpx;
  font-weight: 500;
}

.records-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
}

.records-list {
  min-height: 200rpx;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.record-info {
  flex: 1;
}

.record-time {
  font-size: 24rpx;
  color: #666666;
  display: block;
  margin-bottom: 4rpx;
}

.record-amount {
  font-size: 28rpx;
  font-weight: 500;
  color: #333333;
}

.delete-button {
  background-color: transparent;
  color: #ff4757;
  font-size: 24rpx;
  padding: 10rpx 20rpx;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200rpx;
  color: #999999;
  font-size: 24rpx;
}

/* 弹窗样式 */
.popup-content {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 40rpx;
  width: 80%;
  max-width: 500rpx;
}

.popup-title {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  text-align: center;
  margin-bottom: 30rpx;
}

.input-section {
  margin-bottom: 40rpx;
}

.amount-input {
  width: 100%;
  padding: 20rpx;
  border: 2rpx solid #f0f0f0;
  border-radius: 8rpx;
  font-size: 28rpx;
  text-align: center;
}

.popup-buttons {
  display: flex;
  gap: 20rpx;
}

.popup-button {
  flex: 1;
  padding: 20rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
  font-weight: 500;
}

.popup-button.cancel {
  background-color: #f5f5f5;
  color: #333333;
}

.popup-button.confirm {
  background-color: #4CAF50;
  color: #ffffff;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .container {
    background-color: #1a1a1a;
  }
  
  .progress-section,
  .records-section {
    background-color: #2a2a2a;
    box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.3);
  }
  
  .progress-title,
  .stat-value,
  .section-title,
  .record-amount {
    color: #ffffff;
  }
  
  .progress-value,
  .stat-label,
  .record-time {
    color: #cccccc;
  }
  
  .progress-bar {
    background-color: #3a3a3a;
  }
  
  .progress-stats {
    border-top-color: #3a3a3a;
  }
  
  .record-item {
    border-bottom-color: #3a3a3a;
  }
  
  .custom-button {
    background-color: #2a2a2a;
    border-color: #4CAF50;
  }
  
  .empty-state {
    color: #666666;
  }
  
  .popup-content {
    background-color: #2a2a2a;
  }
  
  .popup-title {
    color: #ffffff;
  }
  
  .amount-input {
    background-color: #3a3a3a;
    border-color: #4a4a4a;
    color: #ffffff;
  }
  
  .popup-button.cancel {
    background-color: #3a3a3a;
    color: #ffffff;
  }
}
</style>
