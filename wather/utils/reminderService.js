// 提醒服务模块
class ReminderService {
  constructor() {
    this.reminderInterval = null
    this.lastReminderTime = null
  }

  // 初始化提醒服务
  init() {
    const userSettings = uni.getStorageSync('userSettings')
    if (!userSettings || !userSettings.notificationEnabled) {
      return
    }

    // 清除之前的提醒
    this.clearReminder()

    // 根据提醒方式设置
    if (userSettings.customReminderTimes && userSettings.customReminderTimes.length > 0) {
      // 固定时间点提醒
      this.initFixedTimeReminder(userSettings.customReminderTimes)
    } else {
      // 时间间隔提醒
      this.initIntervalReminder(userSettings.reminderInterval)
    }
  }

  // 初始化时间间隔提醒
  initIntervalReminder(interval) {
    // 转换为毫秒
    const intervalMs = interval * 60 * 1000
    
    this.reminderInterval = setInterval(() => {
      this.checkReminder()
    }, intervalMs)

    console.log('时间间隔提醒已初始化，每' + interval + '分钟提醒一次')
  }

  // 初始化固定时间点提醒
  initFixedTimeReminder(timePoints) {
    // 每分钟检查一次是否到达提醒时间
    this.reminderInterval = setInterval(() => {
      const now = new Date()
      const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0')
      
      // 检查是否到达提醒时间点
      if (timePoints.includes(currentTime)) {
        // 检查是否已经提醒过（避免重复提醒）
        const today = now.toDateString()
        const reminderKey = 'lastReminder_' + today + '_' + currentTime
        const lastReminder = uni.getStorageSync(reminderKey)
        
        if (!lastReminder) {
          this.triggerReminder()
          uni.setStorageSync(reminderKey, true)
        }
      }
    }, 60000) // 每分钟检查一次

    console.log('固定时间点提醒已初始化，提醒时间：' + timePoints.join(', '))
  }

  // 检查是否需要提醒
  checkReminder() {
    const now = new Date()
    
    // 检查是否在合理的提醒时间范围内（例如 8:00 - 22:00）
    const hour = now.getHours()
    if (hour < 8 || hour > 22) {
      return
    }

    // 检查是否已经提醒过（避免重复提醒）
    const today = now.toDateString()
    const reminderKey = 'lastReminder_' + today
    const lastReminder = uni.getStorageSync(reminderKey)
    
    // 如果没有提醒记录，或者距离上次提醒已经超过了设置的间隔
    if (!lastReminder) {
      this.triggerReminder()
      uni.setStorageSync(reminderKey, now.getTime())
    }
  }

  // 触发提醒
  triggerReminder() {
    // 检查小程序是否在前台
    const pages = getCurrentPages()
    if (pages.length > 0) {
      // 前台提醒：显示弹窗
      this.showForegroundReminder()
    } else {
      // 后台提醒：发送微信服务通知
      this.sendBackgroundReminder()
    }
  }

  // 显示前台提醒弹窗
  showForegroundReminder() {
    uni.showModal({
      title: '喝水提醒',
      content: '该喝水了！保持水分对健康很重要',
      confirmText: '已喝水',
      cancelText: '稍后提醒',
      success: (res) => {
        if (res.confirm) {
          // 记录喝水
          const userSettings = uni.getStorageSync('userSettings')
          const singleAmount = userSettings.singleAmount || 200
          
          const newRecord = {
            id: Date.now(),
            amount: singleAmount,
            time: new Date().toISOString()
          }
          
          const drinkRecords = uni.getStorageSync('drinkRecords') || []
          drinkRecords.unshift(newRecord)
          uni.setStorageSync('drinkRecords', drinkRecords)
          
          uni.showToast({
            title: '已记录喝水',
            icon: 'success'
          })
        } else if (res.cancel) {
          // 10分钟后再次提醒
          setTimeout(() => {
            this.showForegroundReminder()
          }, 10 * 60 * 1000)
        }
      }
    })
  }

  // 发送后台提醒（微信服务通知）
  sendBackgroundReminder() {
    // 检查是否支持订阅消息
    if (uni.requestSubscribeMessage && uni.cloud) {
      // 实际项目中，这里需要调用云函数发送订阅消息
      // 或者使用服务端接口发送
      console.log('发送后台提醒')
      
      // 示例：调用云函数发送订阅消息
      // uni.cloud.callFunction({
      //   name: 'sendReminder',
      //   data: {
      //     type: 'drinkWater'
      //   },
      //   success: (res) => {
      //     console.log('订阅消息发送成功', res)
      //   },
      //   fail: (err) => {
      //     console.log('订阅消息发送失败', err)
      //   }
      // })
    }
  }

  // 清除提醒
  clearReminder() {
    if (this.reminderInterval) {
      clearInterval(this.reminderInterval)
      this.reminderInterval = null
    }
  }

  // 手动触发一次提醒
  testReminder() {
    this.triggerReminder()
  }
}

// 导出单例
export default new ReminderService()
