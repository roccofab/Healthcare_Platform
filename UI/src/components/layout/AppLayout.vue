<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { getStoredUserProfile, validateToken } from '../../utils/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const navigationItems = [
  { label: 'Dashboard', icon: '🏠', routeName: 'dashboard' },
  { label: 'Appointments', icon: '📅', routeName: 'appointments' },
  { label: 'Doctors', icon: '👨‍⚕️', routeName: 'doctors' },
  { label: 'Patients', icon: '🧑', routeName: 'patients' },
  { label: 'Users', icon: '👥', routeName: 'users' },
  { label: 'Billing', icon: '💳', routeName: 'billing' },
  { label: 'Reports', icon: '📈', routeName: 'reports' },
]

// Use the persisted profile if the store has not been initialized yet.
const currentUserProfile = computed(() => {
  return authStore.user ?? getStoredUserProfile() ?? null
})

const currentUserName = computed(() => {
  const profile = currentUserProfile.value
  return profile?.name?.trim() || profile?.email?.split('@')[0] || 'Unknown user'
})

const currentUserRole = computed(() => {
  const profile = currentUserProfile.value
  const roleFromProfile = profile?.role?.trim().toUpperCase()

  if (roleFromProfile) {
    return roleFromProfile
  }

  // Fall back to the token role when the profile does not provide one.
  const tokenPayload = validateToken()
  return tokenPayload?.role?.trim().toUpperCase() || 'ADMINISTRATOR'
})

// Show at most the initials of the first two words in the avatar.
const initials = computed(() => {
  return currentUserName.value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'JD'
})

const isActiveRoute = (routeName: string) => route.name === routeName

const navigateTo = (routeName: string) => {
  router.push({ name: routeName })
}
</script>

<template>
  <div class="app-shell">
    <aside class="app-sidebar">
      <div class="app-sidebar__brand">
        <div class="app-sidebar__brand-badge">HC</div>
        <div>
          <div class="app-sidebar__brand-title">HC Healthcare</div>
          <div class="app-sidebar__brand-subtitle">Hospital Management</div>
        </div>
      </div>

      <nav class="app-sidebar__nav" aria-label="Sidebar navigation">
        <button
          v-for="item in navigationItems"
          :key="item.routeName"
          type="button"
          class="app-sidebar__item"
          :class="{ 'app-sidebar__item--active': isActiveRoute(item.routeName) }"
          @click="navigateTo(item.routeName)"
        >
         
          <span>{{ item.label }}</span>
        </button>
      </nav>

      <div class="app-sidebar__footer">
        <div class="app-sidebar__profile">
          <div class="app-sidebar__avatar">{{ initials }}</div>
          <div>
            <div class="app-sidebar__user">{{ currentUserName }}</div>
            <div class="app-sidebar__role">{{ currentUserRole }}</div>
          </div>
        </div>
      </div>
    </aside>

    <main class="app-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background: #f8fafc;
}

.app-sidebar {
  width: 280px;
  min-width: 280px;
  background: linear-gradient(180deg, #0f172a 0%, #172554 100%);
  color: #ffffff;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-shadow: 4px 0 20px rgba(15, 23, 42, 0.15);
}

.app-sidebar__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 6px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.app-sidebar__brand-badge {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.16);
}

.app-sidebar__brand-title {
  font-size: 0.98rem;
  font-weight: 700;
}

.app-sidebar__brand-subtitle {
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.75);
}

.app-sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.app-sidebar__item {
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #e2e8f0;
  cursor: pointer;
  padding: 12px 12px;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.95rem;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.app-sidebar__item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(2px);
}

.app-sidebar__item--active {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-weight: 700;
}

.app-sidebar__icon {
  width: 20px;
  text-align: center;
  font-size: 1.05rem;
}

.app-sidebar__footer {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
}

.app-sidebar__profile {
  display: flex;
  align-items: center;
  gap: 10px;
}

.app-sidebar__avatar {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.16);
  font-weight: 700;
}

.app-sidebar__user {
  font-size: 0.92rem;
  font-weight: 700;
}

.app-sidebar__role {
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.75);
}

.app-content {
  flex: 1;
  padding: 24px;
  min-width: 0;
}

@media (max-width: 900px) {
  .app-shell {
    flex-direction: column;
  }

  .app-sidebar {
    width: 100%;
    min-width: 100%;
  }
}
</style>