import { defineStore } from 'pinia'
import type { User, LoginForm, LoginResponse } from '@/types'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    user: null as User | null
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    username: (state) => state.user?.nickname || state.user?.username || ''
  },

  actions: {
    async login(form: LoginForm): Promise<LoginResponse> {
      await new Promise(resolve => setTimeout(resolve, 800))
      const response: LoginResponse = {
        token: 'mock-token-' + Date.now(),
        user: {
          id: '1',
          username: form.username,
          nickname: form.username === 'admin' ? '系统管理员' : form.username,
          avatar: '',
          role: form.username === 'admin' ? 'admin' : 'user',
          email: `${form.username}@example.com`,
          department: '数据治理部'
        }
      }
      this.token = response.token
      this.user = response.user
      return response
    },

    logout() {
      this.token = ''
      this.user = null
    }
  },

  persist: {
    key: 'data-asset-user',
    storage: localStorage
  }
})
