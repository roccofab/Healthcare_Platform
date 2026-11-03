<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import FormLayout from '@/components/layout/formLayout.vue'
import apiClient from '@/api/axios_client'
import { type ApiError } from '@/api/axios_client'
import { fetchDoctorUsers, type DoctorUserRow } from '@/api/fetchData'

const activeButton = ref('add')
const doctors = ref<Array<Record<string, unknown>>>([])
const isAddFormVisible = ref(false)
const selectedDoctor = ref<DoctorUserRow | null>(null)

// Fetch the latest doctor list after each successful create or delete operation.
const loadDoctors = async () => {
  doctors.value = await fetchDoctorUsers()
}

// The API creates or links the user account together with its doctor profile.
const addDoctor = async (payload: Record<string, string>) => {
  try {
    await apiClient.post('/doctors', {
      name: payload.name,
      email: payload.email,
      phoneNumber: payload.phoneNumber,
      password: 'Password123!',
      role: 'EMPLOYEE',
      specialization: payload.specialization || 'Doctor General',
    })

    isAddFormVisible.value = false
    await loadDoctors()
    alert('Doctor added successfully')
  } catch (error) {
    console.error('Error while creating doctor:', error)
    alert(`Failed to add doctor: ${(error as ApiError).userMessage ?? 'Unexpected server error'}`)
  }
}

const deleteDoctorById = async (id: number) => {
  if(!confirm('Confirm to Delete User?')) return;
  try{
    await apiClient.delete(`/doctors/${id}`)
    selectedDoctor.value = null
    await loadDoctors()
    alert('Doctor deleted successfully')
  } catch (error) {
    console.error('Error while deleting doctor:', error)
    alert(`Failed to delete doctor: ${(error as ApiError).userMessage ?? 'Unexpected server error'}`)
  }
}

const deleteSelectedDoctor = () => {
  if(!selectedDoctor.value) return
  deleteDoctorById(selectedDoctor.value.id)
}

onMounted(() => {
  loadDoctors()
})
</script>

<template>
  <div class="doctors-page">
    <div class="toolbar">
      <button class="toolbar-button" :class="{ active: activeButton === 'save' }" @click="activeButton = 'save'">
        <span>Save</span>
      </button>

      <button class="toolbar-button" :class="{ active: activeButton === 'add' }" @click="isAddFormVisible = true">
        <span>Add</span>
      </button>

      <button class="toolbar-button" :class="{ active: activeButton === 'delete' }" :disabled="!selectedDoctor" @click="deleteSelectedDoctor">
        <span>Delete</span>
      </button>
    </div>

    <DataTable
      :value="doctors"
      v-model:selection="selectedDoctor"
      selectionMode="single"
      :rowClass="(row: DoctorUserRow) => ({ 'selected-doctor-row': row.id === selectedDoctor?.id })"
      tableStyle="min-width: 50rem"
    >
      <Column field="userId" header="User ID" />
      <Column field="name" header="Name" />
      <Column field="specialization" header="Specialization" />
      <Column field="email" header="Email" />
      <Column field="phoneNumber" header="Phone Number" />
    </DataTable>

    <FormLayout :visible="isAddFormVisible" mode="doctor" @close="isAddFormVisible = false" @submit="addDoctor" />
  </div>
</template>

<style scoped>
:deep(.selected-doctor-row) {
  background: #dbeafe !important;
}
</style>
