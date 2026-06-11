<template>
  <div class="login-container">
    <div class="login-bg">
      <div class="bg-shape shape-1"></div>
      <div class="bg-shape shape-2"></div>
      <div class="bg-shape shape-3"></div>
    </div>
    <div class="login-wrapper">
      <div class="login-left">
        <div class="brand">
          <div class="brand-logo">D</div>
          <div class="brand-text">
            <h1>数据资产管理平台</h1>
            <p>Data Asset Management Platform</p>
          </div>
        </div>
        <div class="login-features">
          <div class="feature-item">
            <el-icon :size="24"><DataBoard /></el-icon>
            <div>
              <h4>统一元数据管理</h4>
              <p>集中管理企业所有数据资产</p>
            </div>
          </div>
          <div class="feature-item">
            <el-icon :size="24"><Share /></el-icon>
            <div>
              <h4>数据血缘分析</h4>
              <p>清晰追溯数据流转全链路</p>
            </div>
          </div>
          <div class="feature-item">
            <el-icon :size="24"><CircleCheck /></el-icon>
            <div>
              <h4>智能质量检测</h4>
              <p>自动化数据质量监控与告警</p>
            </div>
          </div>
        </div>
      </div>
      <div class="login-right">
        <div class="login-form-card">
          <h2 class="form-title">账号登录</h2>
          <p class="form-subtitle">欢迎回来，请输入您的账号信息</p>
          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            size="large"
            @submit.prevent="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="form.username"
                placeholder="请输入用户名"
                :prefix-icon="User"
                clearable
              />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="请输入密码"
                :prefix-icon="Lock"
                show-password
                @keyup.enter="handleLogin"
              />
            </el-form-item>
            <div class="form-options">
              <el-checkbox v-model="form.remember">记住我</el-checkbox>
              <a href="#" class="forget-link">忘记密码？</a>
            </div>
            <el-form-item>
              <el-button
                type="primary"
                class="login-btn"
                :loading="loading"
                native-type="submit"
              >
                {{ loading ? '登录中...' : '登 录' }}
              </el-button>
            </el-form-item>
            <div class="login-tips">
              <el-alert
                title="提示"
                type="info"
                :closable="false"
                show-icon
              >
                <template #default>
                  演示账号：admin / 任意密码
                </template>
              </el-alert>
            </div>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock, DataBoard, Share, CircleCheck } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import type { LoginForm } from '@/types'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive<LoginForm>({
  username: 'admin',
  password: '123456',
  remember: true
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await userStore.login(form)
    ElMessage.success('登录成功')
    const redirect = (route.query.redirect as string) || '/'
    router.push(redirect)
  } catch (e) {
    ElMessage.error('登录失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 600px;
  overflow: hidden;
  background: linear-gradient(135deg, #f0f7ff 0%, #e6f7ff 50%, #f0fffa 100%);
}

.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.3;
  filter: blur(60px);
}

.shape-1 {
  width: 500px;
  height: 500px;
  background: linear-gradient(135deg, #1890ff, #13c2c2);
  top: -150px;
  right: -150px;
}

.shape-2 {
  width: 400px;
  height: 400px;
  background: linear-gradient(135deg, #722ed1, #eb2f96);
  bottom: -100px;
  left: -100px;
}

.shape-3 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #52c41a, #13c2c2);
  top: 40%;
  left: 45%;
}

.login-wrapper {
  position: relative;
  z-index: 1;
  display: flex;
  width: 100%;
  height: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 60px;
}

.login-left {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-right: 80px;
}

.brand {
  display: flex;
  align-items: center;
  margin-bottom: 60px;
}

.brand-logo {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: linear-gradient(135deg, #1890ff, #13c2c2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 32px;
  font-weight: 700;
  margin-right: 16px;
  box-shadow: 0 8px 24px rgba(24, 144, 255, 0.3);
}

.brand-text h1 {
  font-size: 28px;
  font-weight: 700;
  color: $text-primary;
  margin: 0;
  line-height: 1.2;
}

.brand-text p {
  font-size: 14px;
  color: $text-secondary;
  margin: 4px 0 0;
}

.login-features {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  transition: $transition-base;

  &:hover {
    transform: translateX(4px);
    background: rgba(255, 255, 255, 0.9);
  }

  .el-icon {
    color: $primary-color;
    margin-right: 16px;
    margin-top: 2px;
    flex-shrink: 0;
  }

  h4 {
    font-size: 16px;
    font-weight: 600;
    color: $text-primary;
    margin: 0 0 4px;
  }

  p {
    font-size: 14px;
    color: $text-secondary;
    margin: 0;
  }
}

.login-right {
  flex: 0 0 480px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-form-card {
  width: 100%;
  padding: 48px 40px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.9);
}

.form-title {
  font-size: 26px;
  font-weight: 700;
  color: $text-primary;
  margin: 0 0 8px;
}

.form-subtitle {
  font-size: 14px;
  color: $text-secondary;
  margin: 0 0 32px;
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.forget-link {
  font-size: 14px;
  color: $primary-color;
  text-decoration: none;

  &:hover {
    color: $primary-hover;
  }
}

.login-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 10px;
}

.login-tips {
  margin-top: 16px;
}

@media (max-width: 1024px) {
  .login-wrapper {
    padding: 0 24px;
  }

  .login-left {
    display: none;
  }

  .login-right {
    flex: 1;
  }
}
</style>
