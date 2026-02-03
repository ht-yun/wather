<template>
  <view class="container">
    <!-- 基础设置 -->
    <view class="settings-section">
      <text class="section-title">基础设置</text>
      <view class="setting-item">
        <text class="setting-label">每日喝水目标</text>
        <view class="setting-control">
          <input type="number" v-model="userSettings.dailyGoal" class="setting-input" />
          <text class="setting-unit">ml</text>
        </view>
      </view>
      <view class="setting-item">
        <text class="setting-label">单次喝水量</text>
        <view class="setting-control">
          <input type="number" v-model="userSettings.singleAmount" class="setting-input" />
          <text class="setting-unit">ml</text>
        </view>
      </view>
    </view>

    <!-- 提醒设置 -->
    <view class="settings-section">
      <text class="section-title">提醒设置</text>
      <view class="setting-item">
        <text class="setting-label">提醒方式</text>
        <view class="setting-control">
          <picker v-model="reminderType" range="['时间间隔', '固定时间点']" class="setting-picker">
            <text>{{ reminderType === '0' ? '时间间隔' : '固定时间点' }}</text>
          </picker>
        </view>
      </view>
      
      <!-- 时间间隔设置 -->
      <view v-if="reminderType === '0'" class="setting-item">
        <text class="setting-label">提醒间隔</text>
        <view class="setting-control">
          <input type="number" v-model="userSettings.reminderInterval" class="setting-input" />
          <text class="setting-unit">分钟</text>
        </view>
      </view>

      <!-- 固定时间点设置 -->
      <view v-else class="setting-item">
        <text class="setting-label">固定提醒时间</text>
        <view class="time-points">
          <view v-for="(time, index) in userSettings.customReminderTimes" :key="index" class="time-point-item">
            <picker mode="time" v-model="userSettings.customReminderTimes[index]" class="time-picker">
              <text>{{ time }}</text>
            </picker>
            <button class="remove-time-button" @click="removeTimePoint(index)">
              <text class="remove-time-text">删除</text>
            </button>
          </view>
          <button class="add-time-button" @click="addTimePoint">
            <text class="add-time-text">+ 添加时间</text>
          </button>
        </view>
      </view>

      <!-- 通知开关 -->
      <view class="setting-item">
        <text class="setting-label">微信通知提醒</text>
        <view class="setting-control">
          <switch v-model="userSettings.notificationEnabled" @change="toggleNotification" />
        </view>
      </view>
    </view>

    <!-- 保存按钮 -->
    <button class="save-button" @click="saveSettings">保存设置</button>

    <!-- 重置按钮 -->
    <button class="reset-button" @click="resetSettings">重置为默认设置</button>
  </view>
</template>

<script>
export default {
  data() {
    return {
      userSettings: {
        dailyGoal: 2000,
        singleAmount: 200,
        reminderInterval: 60,
        customReminderTimes: [],
        notificationEnabled: true
      },
      reminderType: '0' // 0: 时间间隔, 1: 固定时间点
    }
  },
  onLoad() {
    this.loadSettings()
  },
  methods: {
    // 加载设置
    loadSettings() {
      const settings = uni.getStorageSync('userSettings')
      if (settings) {
        this.userSettings = settings
        // 根据是否有自定义时间点判断提醒类型
        this.reminderType = settings.customReminderTimes.length > 0 ? '1' : '0'
      }
    },
    // 保存设置
    saveSettings() {
      // 验证输入值
      if (this.userSettings.dailyGoal <= 0) {
        uni.showToast({
          title: '每日目标必须大于0',
          icon: 'none'
        })
        return
      }
      if (this.userSettings.singleAmount <= 0) {
        uni.showToast({
          title: '单次水量必须大于0',
          icon: 'none'
        })
        return
      }
      if (this.reminderType === '0' && this.userSettings.reminderInterval <= 0) {
        uni.showToast({
          title: '提醒间隔必须大于0',
          icon: 'none'
        })
        return
      }

      // 保存到本地存储
      uni.setStorageSync('userSettings', this.userSettings)
      uni.showToast({
        title: '保存成功',
        icon: 'success'
      })

      // 重新初始化提醒
      this.initReminders()
    },
    // 重置为默认设置
    resetSettings() {
      uni.showModal({
        title: '确认重置',
        content: '确定要重置为默认设置吗？',
        success: (res) => {
          if (res.confirm) {
            this.userSettings = {
              dailyGoal: 2000,
              singleAmount: 200,
              reminderInterval: 60,
              customReminderTimes: [],
              notificationEnabled: true
            }
            this.reminderType = '0'
            this.saveSettings()
          }
        }
      })
    },
    // 添加时间点
    addTimePoint() {
      this.userSettings.customReminderTimes.push('09:00')
    },
    // 删除时间点
    removeTimePoint(index) {
      this.userSettings.customReminderTimes.splice(index, 1)
    },
    // 切换通知开关
    toggleNotification() {
      if (this.userSettings.notificationEnabled) {
        // 请求订阅消息
        this.requestSubscribeMessage()
      }
    },
    // 请求订阅消息
    requestSubscribeMessage() {
      if (uni.requestSubscribeMessage) {
        uni.requestSubscribeMessage({
          tmplIds: ['你的订阅消息模板ID'], // 需要替换为实际的模板ID
          success: (res) => {
            console.log('订阅消息请求成功', res)
          },
          fail: (err) => {
            console.log('订阅消息请求失败', err)
            uni.showToast({
              title: '请在微信设置中开启通知权限',
              icon: 'none'
            })
            this.userSettings.notificationEnabled = false
          }
        })
      }
    },
    // 初始化提醒
    initReminders() {
      // 这里可以调用全局的提醒初始化函数
      // 实际项目中可能需要在App.vue中实现
      console.log('提醒已初始化')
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

.settings-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  font-size: 28rpx;
  color: #333333;
  flex: 1;
}

.setting-control {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.setting-input {
  width: 120rpx;
  padding: 10rpx;
  border: 1rpx solid #f0f0f0;
  border-radius: 8rpx;
  font-size: 24rpx;
  text-align: right;
  margin-right: 10rpx;
}

.setting-unit {
  font-size: 24rpx;
  color: #666666;
}

.setting-picker {
  font-size: 24rpx;
  color: #666666;
}

.time-points {
  width: 100%;
}

.time-point-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
  padding: 15rpx;
  background-color: #f9f9f9;
  border-radius: 8rpx;
}

.time-picker {
  flex: 1;
  font-size: 24rpx;
}

.remove-time-button {
  background-color: transparent;
  color: #ff4757;
  font-size: 22rpx;
  padding: 8rpx 16rpx;
}

.add-time-button {
  width: 100%;
  background-color: #f0f0f0;
  color: #4CAF50;
  font-size: 24rpx;
  padding: 15rpx;
  border-radius: 8rpx;
  margin-top: 10rpx;
}

.save-button {
  background-color: #4CAF50;
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 500;
  padding: 20rpx;
  border-radius: 16rpx;
  margin-top: 40rpx;
  margin-bottom: 20rpx;
}

.reset-button {
  background-color: transparent;
  color: #666666;
  font-size: 24rpx;
  padding: 15rpx;
  border: 1rpx solid #f0f0f0;
  border-radius: 16rpx;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .container {
    background-color: #1a1a1a;
  }
  
  .settings-section {
    background-color: #2a2a2a;
    box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.3);
  }
  
  .section-title,
  .setting-label {
    color: #ffffff;
  }
  
  .setting-unit,
  .setting-picker {
    color: #cccccc;
  }
  
  .setting-item {
    border-bottom-color: #3a3a3a;
  }
  
  .setting-input {
    background-color: #3a3a3a;
    border-color: #4a4a4a;
    color: #ffffff;
  }
  
  .time-point-item {
    background-color: #3a3a3a;
  }
  
  .add-time-button {
    background-color: #3a3a3a;
    color: #4CAF50;
  }
  
  .reset-button {
    background-color: #3a3a3a;
    border-color: #4a4a4a;
    color: #cccccc;
  }
}
</style>
