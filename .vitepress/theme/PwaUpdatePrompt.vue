<template>
  <div
    v-if="needRefresh"
    class="pwa-update-prompt"
    role="dialog"
    aria-live="polite"
    :aria-label="copy.title"
  >
    <button type="button" class="pwa-update-prompt__close" :aria-label="copy.close" @click="close">
      ×
    </button>
    <div class="pwa-update-prompt__title">{{ copy.title }}</div>
    <div class="pwa-update-prompt__desc">{{ copy.description }}</div>
    <button type="button" class="pwa-update-prompt__btn" @click="update">
      {{ copy.update }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { useRegisterSW } from 'virtual:pwa-register/vue'

const { lang } = useData()
const { needRefresh, updateServiceWorker } = useRegisterSW()

const copy = computed(() => {
  if ((lang.value || '').startsWith('zh')) {
    return {
      title: '新版本已就绪',
      description: '本次更新带来体验优化与已知问题修复，欢迎升级到最新版本体验。',
      update: '重启完成更新',
      close: '关闭'
    }
  }
  return {
    title: 'New version ready',
    description: 'This update brings UX improvements and bug fixes. Enjoy the latest version.',
    update: 'Restart to update',
    close: 'Close'
  }
})

function close() {
  needRefresh.value = false
}

function update() {
  void updateServiceWorker(true)
}
</script>

<style>
.pwa-update-prompt {
  position: fixed;
  bottom: 16px;
  left: 50%;
  z-index: 9999;
  box-sizing: border-box;
  width: 280px;
  padding: 14px;
  transform: translateX(-50%);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.16);
  color: var(--vp-c-text-1);
  font: 12px/1.5 system-ui, sans-serif;
}

.pwa-update-prompt__close {
  position: absolute;
  top: 8px;
  right: 10px;
  border: 0;
  background: none;
  color: #9ca3af;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.pwa-update-prompt__title {
  padding-right: 20px;
  font-size: 14px;
  font-weight: 600;
}

.pwa-update-prompt__desc {
  margin: 4px 0 10px;
  color: var(--vp-c-text-2);
}

.pwa-update-prompt__btn {
  width: 100%;
  padding: 6px 0;
  border: 0;
  border-radius: 5px;
  background: #1f6cff;
  color: #fff;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.pwa-update-prompt__btn:hover {
  background: #4c8aff;
}
</style>
