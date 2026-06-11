<template>
  <div class="error-page">
    <div class="error-content">
      <div class="error-code">404</div>
      <div class="error-message">抱歉，您访问的页面不存在</div>
      <div class="error-desc">请检查您输入的地址是否正确，或返回首页继续操作</div>
      <el-button type="primary" size="large" @click="$router.push('/')">
        <el-icon><House /></el-icon>
        返回首页
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { House } from '@element-plus/icons-vue'
</script>

<style lang="scss" scoped>
.error-page {
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $content-bg;
}

.error-content {
  text-align: center;
  padding: 60px;
}

.error-code {
  font-size: 120px;
  font-weight: 700;
  background: linear-gradient(135deg, $primary-color, #13c2c2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
  margin-bottom: 24px;
}

.error-message {
  font-size: 24px;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: 12px;
}

.error-desc {
  font-size: 14px;
  color: $text-secondary;
  margin-bottom: 32px;
}
</style>
