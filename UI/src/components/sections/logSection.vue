<template>

  <div class="login-page">
    <header class="custom-login-header">
    <div class="header-content">
      <h1 class="app-title">
        <span class="hc-logo">HC</span>
        <span class="title-text">Healthcare Platform</span>
      </h1>
    </div>
  </header>
  </div>
  <div class="login-container">
    <form @submit.prevent="handleLogin" class="login-form">
      <div class="login-header">
        <span class="brand-mark">Sign in to Login</span>
      </div>
      <div class="form-group">
        <label for="email">Email</label>
        <input type="email" id="email" v-model="email" required />
      </div>
      <div class="form-group">
        <label for="password">Password</label>
        <input type="password" id="password" v-model="password" required />
      </div>
      <button type="submit" class="login-button">Log in</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useRouter } from 'vue-router'

const email = ref("")
const password = ref("")
const authStore = useAuthStore()
const router = useRouter()

const handleLogin = async () => {
  try {
    await authStore.login({ email: email.value, password: password.value })
    router.push({ name: "appointments" })
  } catch (error) {
    alert("Login failed. Please check your credentials.")
    console.error("Login error:", error)
  }
}
</script>

<style scoped>
.custom-login-header {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  width: 100%;
  background: linear-gradient(180deg, #0f172a 0%, #172554 100%);
  padding: 15px 24px;
  box-shadow: 4px 0 20px rgba(15, 23, 42, 0.15);
}

.header-content {
  max-width: 1200px;
  width: 100%;
  text-align: left;
}

.app-title {
  margin: 0;
  display: flex;
  justify-content:flex-start;
  align-items:first baseline;
  gap: 10px;
  font-family: 'Inter', sans-serif;
}

.hc-logo {
  font-size: 4.8rem;
  font-weight: 800;
  letter-spacing: 2px;
   display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 6px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.16);
}

.title-text {
  font-size: 1.4rem;
  font-weight: 600;
  color: white;
}

.login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80dvh;
  background-color: #F5F7FA;
}

.login-header {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 32px;
}

.brand-mark {
  display: inline-block;
  font-size: 1.2rem;
  font-weight: 100;
  text-align: center;
}

.login-form {
  background-color: #fff;
  min-height: 60vh;
  padding: 70px 50px;
  border-radius: 16px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 500px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
  color: #333;
}

.form-group input {
  width: 100%;
  height: 48px;
  padding: 10px;
  border: 1px solid #CBD5E1;
  border-radius: 4px;
  font-size: 16px;
}

.form-group input:focus {
  border-color: #2563EB;
  outline: none;
}

.login-button {
  background-color: #2563EB;
  color: white;
  padding: 12px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 18px;
  font-weight: bold;
  transition: background-color 0.2s;
  text-shadow: 1px 1px 3px rgba(0,0,0,0.30);
}

.login-button:hover {
  background-color: #1D4ED8;
}
</style>