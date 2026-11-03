<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="auth-layout">
    <div class="auth-layout__background">
      <div class="auth-layout__content">
        <!-- Render the active authentication page inside this layout. -->
        <RouterView />
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #eef2ff 0%, #f8fafc 100%);
}

.auth-layout__background {
  width: 100%;
  min-height: 100vh;
}

.auth-layout__content {
  width: 100%;
}
</style>