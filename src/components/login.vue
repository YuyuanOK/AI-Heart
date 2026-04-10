<template>
  <div class="login-one">
    <el-row>
      <el-col :span="8">
        &nbsp;
      </el-col>
      <el-col :span="8">
        <br><br><br><br><br><br><br><br><br>
        <h1 align="center">AI智能数据分析助手</h1>
        <el-tabs type="border-card">
          <!-- 登录 -->
          <el-tab-pane label="用户登录">
            <el-form label-width="80px">
              <el-form-item label="邮箱">
                <el-input v-model="email"></el-input>
              </el-form-item>

              <el-form-item label="验证码">
                <el-col :span="12">
                  <el-input v-model="code"></el-input>
                </el-col>
                <el-col :span="1">
                  &nbsp;
                </el-col>
                <el-col :span="11">
                  <el-button 
                    type="success" 
                    icon="Message"
                    @click="sendCode"
                    :disabled="stopButton"
                  >
                    发送验证码
                  </el-button>
                </el-col>
              </el-form-item>

              <el-form-item>
                <el-button 
                  type="success" 
                  icon="UserFilled" 
                  @click="login"
                >
                  登录
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>

          <!-- 注册 -->
          <el-tab-pane label="用户注册">
            <el-form label-width="80px">
              <el-form-item label="邮箱">
                <el-input v-model="email"></el-input>
              </el-form-item>

              <el-form-item label="验证码">
                <el-col :span="12">
                  <el-input v-model="code"></el-input>
                </el-col>
                <el-col :span="1">
                  &nbsp;
                </el-col>
                <el-col :span="11">
                  <el-button 
                    type="success" 
                    icon="Message"
                    @click="sendCode"
                    disabled="codeDisabled"
                  >
                    {{ codeText }}
                  </el-button>
                </el-col>
              </el-form-item>

              <el-form-item>
                <el-button 
                  type="success" 
                  icon="UserFilled"
                >
                  注册
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </el-col>
      <el-col :span="8">
        &nbsp;
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { Message, UserFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

export default {
  name: "Login",
  components: {
    Message,
    UserFilled
  },
  data() {
    return {
      email: "",    // 邮箱
      code: "",     // 验证码
      stopButton:false //是否禁用发送验证码按钮
    }
  },
  methods: {
    // 发送验证码（带60秒倒计时）
    sendCode() {
      this.stopButton = true
      // 发送AJAX请求
      this.$http.post('http://localhost:8000/sendCode',{ "email":this.email})
        .then(res => {
          if(res.data.code === 200){
            ElMessage.success(res.data.msg)
            this.stopButton = false
          }else{
            ElMessage.error(res.data.msg)
            
          }

        }).catch(error => {
          console.log(error);
          this.stopButton = false
        })
     
    },
    
    // 登录
    login() {
      // 发送AJAX请求
      this.$http.post('http://localhost:8000/login',{ "email":this.email,"code":this.code})
        .then(res => {
          if(res.data.code === 200){
            ElMessage.success(res.data.msg)
            // 把用户名存入本地存储
            localStorage.setItem("user_name",this.email)
            // 跳转到聊天页面
            this.$router.push({ name: 'Chat' })
          }else{
            ElMessage.error(res.data.msg)
          }
        }).catch(error => {
          console.log(error);
        })
    }
  },
  beforeUnmount() {
    // 清除定时器防止内存泄漏
    if (this.timer) clearInterval(this.timer)
  }
}
</script>

<style scoped>
@import url('../assets/css/login.css');
</style>