<template>
  <el-container>
    <el-header>
      <el-row>
        <el-col :span="8"><h1>AI智能数据分析助手</h1></el-col>
        <el-col :span="8">&nbsp;</el-col>
        <el-col :span="8" align="right" style="padding-top: 10px">
          <el-button type="success">退出登录</el-button>
          <el-button type="success">用户:张三</el-button>
        </el-col>
      </el-row>
    </el-header>
    <el-container>
      <el-aside width="260px">
        <div align="center">
          <br />
          <el-button type="primary" icon="Plus" @click="newChat">新对话</el-button>
        </div>
        <hr />
        <el-menu
          :default-active="activeChatId"
          @select="selectChat"
          background-color="wheat"
        >
          <el-menu-item
            v-for="chat in chatList"
            :key="chat.id"
            :index="chat.id"
          >
            <el-icon><ChatDotRound /></el-icon>
            <template #title>
              {{ chat.title.substring(0, 5) }}
              <el-button type="text" size="small" icon="Delete" />
            </template>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-main>
          <div
            v-for="x in currentChat.messages"
            class="chat-message"
            :class="x.role"
            :key="x.id"
          >
            <div>
              <el-avatar :src="x.role === 'user' ? userAvatar : botAvatar" />
            </div>
            <div>
              <div
                v-if="x.type === 'text'"
                v-html="formatMessage(x.content)"
                class="bubble"
              />
              <div
                v-if="x.type === 'chart' && x.role === 'assistant'"
                :id="`chart-${x.id}`"
                style="width: 800px; height: 300px"
                class="bubble"
              />
            </div>
          </div>
        </el-main>
        <el-footer>
          <el-form :inline="true">
            <el-form-item>
              <el-input
                type="textarea"
                v-model="inputMessage"
                style="width: 1000px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="success" icon="ChatDotRound" @click="sendMessage">发送</el-button>
              <el-button type="success" icon="ChatDotRound" @click="startVosk" :disabled="stopVosk">开启语音识别</el-button>
            </el-form-item>
          </el-form>
        </el-footer>
      </el-container>
    </el-container>
  </el-container>
</template>

<script>
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import * as echarts from 'echarts'
import userAvatar from '@/assets/images/user.jpeg'
import botAvatar from '@/assets/images/bot.jpeg'

import { Plus, ChatDotRound, Delete, UserFilled } from '@element-plus/icons-vue'

export default {
  name: 'Chat',
  components: { Plus, ChatDotRound, Delete, UserFilled },
  data() {
    return {
      isChat: false,
      userId: "",
      course: "Python",
      num: 2,
      inputMessage: '开始',
      userAvatar: userAvatar,
      botAvatar: botAvatar,
      activeChatId: '1',
      chatList: [],
      stopVosk: false,
      websocket: null,
      sse: null,
    }
  },
  computed: {
    currentChat() {
      return this.chatList.find((x) => x.id === this.activeChatId) || { messages: [] }
    }
  },
  mounted() {
    this.userId = localStorage.getItem("user_name") || "test"
    
    // 🔥 修复：默认创建一个对话，否则无法发消息
    if (this.chatList.length === 0) {
      this.newChat()
    }
  },
  methods: {
    selectChat(id) {
      this.activeChatId = id
    },
    newChat() {
      const id = new Date().getTime().toString()
      const chat = { id, title: '新对话', messages: [] }
      this.chatList.push(chat)
      this.activeChatId = id
      this.isChat = true
    },

    formatMessage(content) {
      return DOMPurify.sanitize(marked.parse(content || ''))
    },

    startVosk() {
      this.stopVosk = true
      this.websocket = new WebSocket('ws://localhost:8000/startVosk')
      this.websocket.onopen = (e) => {
        console.log("websocket链接成功")
      }
      this.websocket.onmessage = (e) => {
        if (e.data.includes("语音识别已启动")) {
          this.$message.success(e.data)
        } else {
          this.inputMessage = e.data
          this.stopVosk = false
          this.sendMessage()
        }
      }
    },

    // ==============================================
    // 🔥 🔥 🔥 这是修复后的核心发送方法
    // ==============================================
    sendMessage() {
      if (!this.inputMessage.trim()) return

      // 关闭旧SSE
      if (this.sse) {
        this.sse.close()
        this.sse = null
      }

      // 🔥 关键：找到真实的聊天对象
      const realChat = this.chatList.find(x => x.id === this.activeChatId)
      if (!realChat) return

      // 1. 用户消息
      const id = Date.now().toString()
      const userMsg = {
        id: id,
        role: "user",
        content: this.inputMessage,
        type: "text"
      }
      realChat.messages.push(userMsg)

      // 2. AI空消息
      const aiMsg = {
        id: id,
        role: "assistant",
        content: "",
        type: "text"
      }
      realChat.messages.push(aiMsg)
      const aiIndex = realChat.messages.length - 1

      // 3. SSE请求
      const params = new URLSearchParams({
        question: this.inputMessage,
        user_id: this.userId,
        course: this.course,
        num: this.num
      }).toString()

      this.sse = new EventSource(`http://localhost:8000/chat?${params}`)

      // 4. 接收流式消息
      this.sse.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data)
          if (data.done) {
            this.sse.close()
            this.sse = null
            return
          }
          // 🔥 直接修改真实数据 → 页面立刻显示
          realChat.messages[aiIndex].content += data.content
          console.log("实时回复：", realChat.messages[aiIndex].content)
        } catch (err) {}
      }

      this.sse.onerror = () => {
        this.sse.close()
        this.sse = null
      }

      // 清空输入框
      this.inputMessage = ""
    }
  }
}
</script>

<style scoped>
.el-header {
  background-image: url(../assets/images/login.jpeg);
  background-size: cover;
  background-repeat: no-repeat;
  overflow: hidden;
  height: 100%;
}

.el-footer {
  background-color: white;
  color: #333;
}

.el-aside {
  background-color: wheat;
  color: #333;
  text-align: center;
}

.el-main {
  overflow: auto;
  height: 700px;
}

.chat-message {
  display: flex;
  gap: 12px;
  margin: 10px 0;
}

.chat-message.user {
  flex-direction: row-reverse;
}

.user .bubble {
  background: #409eff;
  color: #fff;
  padding: 12px 16px;
  border-radius: 12px;
}

.assistant .bubble {
  background: white;
  color: #333;
  padding: 12px 16px;
  border: 1px solid #eee;
  border-radius: 12px;
}
</style>