import { defineStore } from 'pinia'
import type { TableInfo, FavoriteItem } from '@/types'

function toFavoriteItem(table: TableInfo): FavoriteItem {
  const { id, name, database, schema, description, owner, rows, updateTime, status, tags } = table
  return { id, name, database, schema, description, owner, rows, updateTime, status, tags }
}

export const useFavoriteStore = defineStore('favorite', {
  state: () => ({
    favorites: [] as FavoriteItem[]
  }),

  getters: {
    favoriteCount: (state) => state.favorites.length,
    isFavorite: (state) => (id: string) => state.favorites.some(f => f.id === id)
  },

  actions: {
    toggleFavorite(table: TableInfo): boolean {
      const idx = this.favorites.findIndex(f => f.id === table.id)
      if (idx >= 0) {
        this.favorites.splice(idx, 1)
        return false
      }
      this.favorites.unshift(toFavoriteItem(table))
      return true
    },

    removeFavorite(id: string) {
      const idx = this.favorites.findIndex(f => f.id === id)
      if (idx >= 0) this.favorites.splice(idx, 1)
    },

    clearFavorites() {
      this.favorites = []
    }
  },

  persist: {
    key: 'data-asset-favorites',
    storage: localStorage
  }
})
