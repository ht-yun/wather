<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
import reminderService from './utils/reminderService.js'

export default {
  onLaunch() {
    console.log('App Launch')
    // 初始化本地存储数据
    this.initStorage()
    // 初始化提醒服务
    reminderService.init()
  },
  onShow() {
    console.log('App Show')
    // 小程序显示时重新初始化提醒服务
    reminderService.init()
  },
  onHide() {
    console.log('App Hide')
  },
  methods: {
    initStorage() {
      // 检查是否存在用户设置
      const userSettings = uni.getStorageSync('userSettings')
      if (!userSettings) {
        // 默认设置
        const defaultSettings = {
          dailyGoal: 2000,
          singleAmount: 200,
          reminderInterval: 60, // 每60分钟提醒一次
          customReminderTimes: [],
          notificationEnabled: true
        }
        uni.setStorageSync('userSettings', defaultSettings)
      }
      
      // 检查是否存在喝水记录
      const drinkRecords = uni.getStorageSync('drinkRecords')
      if (!drinkRecords) {
        uni.setStorageSync('drinkRecords', [])
      }
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  background-color: #f5f5f5;
}

#app {
  min-height: 100vh;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  body {
    background-color: #1a1a1a;
    color: #ffffff;
  }
}
</style>
