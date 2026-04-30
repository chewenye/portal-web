<template>
  <div :class="$style.tabs">
    <div :class="$style.tabList">
      <div
        v-for="tab in tabs"
        :key="tab.name"
        :class="[$style.tab, { [$style.active]: activeTab === tab.name }]"
        @click="handleClick(tab)"
      >
        <span :class="$style.title">{{ getTabTitle(tab) }}</span>
        <ReloadOutlined
          v-if="activeTab === tab.name"
          :class="$style.refresh"
          @click.stop="handleRefresh(tab)"
        />
        <CloseOutlined
          v-if="!tab.affix"
          :class="$style.close"
          @click.stop="handleClose(tab)"
        />
      </div>
    </div>

    <a-dropdown>
      <span :class="$style.more">
        <DownOutlined />
      </span>
      <template #overlay>
        <a-menu>
          <a-menu-item key="refresh" @click="handleRefreshCurrent">
            <ReloadOutlined />
            <span>{{ t('layout.tabs.refreshCurrent') }}</span>
          </a-menu-item>
          <a-menu-divider />
          <a-menu-item key="closeOther" @click="handleCloseOther">
            <CloseOutlined />
            <span>{{ t('layout.tabs.closeOther') }}</span>
          </a-menu-item>
          <a-menu-item key="closeRight" @click="handleCloseRight">
            <RightOutlined />
            <span>{{ t('layout.tabs.closeRight') }}</span>
          </a-menu-item>
          <a-menu-item key="closeAll" @click="handleCloseAll">
            <MinusOutlined />
            <span>{{ t('layout.tabs.closeAll') }}</span>
          </a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
  </div>
</template>

<script setup lang="ts">
import {
  DownOutlined,
  ReloadOutlined,
  CloseOutlined,
  RightOutlined,
  MinusOutlined,
} from '@ant-design/icons-vue'
import { useAppStore } from '@portal-web/shared/store'
import type { TabItem } from '@portal-web/shared/types/menu'
import { menuNameToI18nKey } from '@portal-web/shared/utils'
import {
  Dropdown as ADropdown,
  Menu as AMenu,
  MenuItem as AMenuItem,
  MenuDivider as AMenuDivider,
} from 'ant-design-vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const router = useRouter()
const { t, te } = useI18n()
const appStore = useAppStore()

const tabs = computed(() => appStore.tabs)
const activeTab = computed(() => appStore.activeTab)

function getTabTitle(tab: TabItem): string {
  const key = menuNameToI18nKey(tab.name)
  return te(key) ? t(key) : tab.title
}

function handleClick(tab: TabItem) {
  appStore.setActiveTab(tab.name)
  router.push(tab.path)
}

function handleClose(tab: TabItem) {
  appStore.closeTab(tab.name)
}

function handleRefresh(tab: TabItem) {
  router.replace({ path: '/redirect' + tab.path })
}

function handleRefreshCurrent() {
  const currentTab = tabs.value.find((tab) => tab.name === activeTab.value)
  if (currentTab) {
    handleRefresh(currentTab)
  }
}

function handleCloseOther() {
  appStore.closeOtherTabs(activeTab.value)
}

function handleCloseRight() {
  appStore.closeRightTabs(activeTab.value)
}

function handleCloseAll() {
  appStore.closeAllTabs()
}
</script>

<style module lang="scss">
.tabs {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  height: var(--tab-height);
  padding: 0 var(--spacing-md);
  background-color: var(--bg-primary);
  border-bottom: 1px solid var(--border-color-secondary);
}

.tabList {
  display: flex;
  flex: 1;
  gap: 4px;
  overflow-x: auto;

  &::-webkit-scrollbar {
    height: 0;
  }
}

.tab {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 12px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  background-color: var(--bg-tertiary);
  border-radius: var(--border-radius-sm);

  &:hover {
    color: var(--text-primary);
  }

  &.active {
    color: var(--primary-color);
    background-color: var(--bg-primary);
    border-bottom: 2px solid var(--primary-color);
  }
}

.title {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.refresh,
.close {
  font-size: 10px;
  opacity: 0;

  &:hover {
    opacity: 1;
  }
}

.tab:hover,
.tab.active {
  .refresh,
  .close {
    opacity: 0.6;

    &:hover {
      opacity: 1;
    }
  }
}

.more {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-left: var(--spacing-sm);
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: var(--border-radius-sm);

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }
}
</style>
