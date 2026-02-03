# 微信小程序配置说明

## 订阅消息模板申请步骤

1. **登录微信公众平台**
   - 访问 https://mp.weixin.qq.com/
   - 使用小程序账号登录

2. **进入订阅消息管理**
   - 在左侧菜单中找到「功能」->「订阅消息」
   - 点击「公共模板库」

3. **选择合适的模板**
   - 搜索关键词：「提醒」、「健康」等
   - 选择一个适合喝水提醒的模板，建议包含以下内容：
     - 提醒类型：喝水提醒
     - 提醒内容：该喝水了！保持水分对健康很重要
     - 可选：时间、备注等字段

4. **申请模板**
   - 点击「选用」按钮
   - 填写模板名称，如「喝水提醒」
   - 确认模板字段
   - 提交申请

5. **获取模板ID**
   - 申请成功后，在「我的模板」中可以看到已申请的模板
   - 复制模板ID
   - 在 `pages/settings/settings.vue` 文件中替换 `tmplIds` 数组中的值

## manifest.json 配置

在 `manifest.json` 文件中，需要配置以下内容：

1. **微信小程序AppID**
   - 在 `mp-weixin` 节点下，填写你的小程序AppID
   ```json
   "mp-weixin": {
     "appid": "你的小程序AppID",
     "setting": {
       "urlCheck": false
     },
     "usingComponents": true
   }
   ```

2. **权限配置**
   - 如需使用地理位置等权限，需要在 `mp-weixin` 节点下添加 `permission` 配置

## 后台提醒实现

### 方式一：使用微信云开发

1. **开通云开发**
   - 在微信开发者工具中，点击「云开发」按钮
   - 按照提示开通云开发环境

2. **创建云函数**
   - 在 `cloudfunctions` 目录下创建 `sendReminder` 云函数
   - 云函数代码示例：
   ```javascript
   // cloudfunctions/sendReminder/index.js
   exports.main = async (event, context) => {
     const { OPENID } = cloud.getWXContext()
     
     try {
       const result = await cloud.openapi.subscribeMessage.send({
         touser: OPENID,
         templateId: '你的模板ID',
         page: 'pages/index/index',
         data: {
           thing1: {
             value: '喝水提醒'
           },
           thing2: {
             value: '该喝水了！保持水分对健康很重要'
           }
         }
       })
       return result
     } catch (err) {
       console.error('发送订阅消息失败', err)
       return err
     }
   }
   ```

3. **部署云函数**
   - 在微信开发者工具中，右键点击云函数目录，选择「上传并部署」

### 方式二：使用服务器接口

如果不使用云开发，可以搭建自己的服务器，通过微信API发送订阅消息。

1. **获取access_token**
   - 通过小程序的AppID和AppSecret获取access_token

2. **调用发送订阅消息接口**
   - 向 `https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=ACCESS_TOKEN` 发送POST请求
   - 请求参数示例：
   ```json
   {
     "touser": "用户的OPENID",
     "template_id": "你的模板ID",
     "page": "pages/index/index",
     "data": {
       "thing1": {
         "value": "喝水提醒"
       },
       "thing2": {
         "value": "该喝水了！保持水分对健康很重要"
       }
     }
   }
   ```

## 其他配置

1. **项目名称和图标**
   - 在 `manifest.json` 文件中修改 `name` 和 `description`
   - 在 `static` 目录下添加 `logo.png` 作为小程序图标

2. **tabBar图标**
   - 在 `static/tabbar` 目录下添加以下图标文件：
     - `home.png` 和 `home-active.png`
     - `settings.png` 和 `settings-active.png`
     - `record.png` 和 `record-active.png`

3. **调试配置**
   - 在微信开发者工具中，开启「不校验合法域名」选项，方便本地调试
