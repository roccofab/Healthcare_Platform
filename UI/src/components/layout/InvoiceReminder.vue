<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (event: 'ok'): void
  (event: 'close'): void
}>()
</script>

<template>
  <div v-if="visible" class="reminder-overlay" @click.self="emit('close')">
    <section
      class="reminder-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-reminder-title"
    >
      <button
        class="reminder-close"
        type="button"
        aria-label="Close reminder"
        @click="emit('close')"
      >
        ×
      </button>

      <h2 id="invoice-reminder-title" class="reminder-title">Invoice reminder</h2>
      <p class="reminder-message">
        Before proceeding with other activities, add the invoice at
        <RouterLink to="/billing" class="billing-link" @click="emit('close')">
          Billing
        </RouterLink>.
      </p>

      <div class="reminder-actions">
        <button class="secondary-button" type="button" @click="emit('close')">Close</button>
        <button class="primary-button" type="button" @click="emit('ok')">OK</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.reminder-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(2px);
}

.reminder-card {
  position: relative;
  width: min(480px, 100%);
  padding: 1.5rem;
  border: 1px solid #dbe3ee;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.2);
}

.reminder-close {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 2rem;
  height: 2rem;
  border: 0;
  border-radius: 999px;
  background: #eef2ff;
  color: #0f172a;
  font-size: 1.4rem;
  cursor: pointer;
}

.reminder-close:hover {
  background: #e2e8f0;
}

.reminder-title {
  margin: 0 2rem 1rem 0;
  color: #0f172a;
  font-size: 1.25rem;
  font-weight: 700;
}

.reminder-message {
  margin: 0;
  color: #334155;
  line-height: 1.6;
}

.billing-link {
  color: #2563eb;
  font-weight: 600;
  text-decoration: underline;
}

.reminder-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.primary-button,
.secondary-button {
  min-width: 96px;
  min-height: 42px;
  padding: 0.7rem 1rem;
  border: 0;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
}

.primary-button {
  background: #2563eb;
  color: #ffffff;
}

.secondary-button {
  background: #e2e8f0;
  color: #0f172a;
}
</style>
