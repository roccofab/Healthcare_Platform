<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import FormLayout from '@/components/layout/formLayout.vue'
import apiClient, { type ApiError } from '@/api/axios_client'
import { fetchUsers, type UserSectionRow } from '@/api/fetchData'

const activeButton = ref('add')
const users = ref<UserSectionRow[]>([])
const isFormVisible = ref(false)
const selectedUser = ref<UserSectionRow | null>(null)
const formAction = ref<'add' | 'update'>('add');
const formInitialData = ref<Record<string, string> | null>(null);

// Refresh the table from the API after user changes.
const loadUsers = async () => {
  users.value = await fetchUsers()
}

// Create the user, close the form, and reload the table on success.
const addUser = async (payload: Record<string, string>) => {
  try {
    await apiClient.post('/users', {
      name: payload.name,
      email: payload.email,
      phoneNumber: payload.phoneNumber,
      password: 'Password123!',
      role: payload.role || 'EMPLOYEE',
      specialization: payload.specialization || 'Employee Administrative',
    })

    isFormVisible.value = false
    await loadUsers()
    alert('User added successfully')
  } catch (error) {
    console.error('Error while creating user:', error)
    alert(`Failed to add user: ${(error as ApiError).userMessage ?? 'Unexpected server error'}`)
  }
}

const openAddForm = () => {
  activeButton.value = 'add'
  formAction.value = 'add'
  selectedUser.value = null
  formInitialData.value = null
  isFormVisible.value = true
}

const deleteUserById = async (id: number) => {
  if(!confirm('Confirm to Delete User?')) return;
  try{
    await apiClient.delete(`/users/${id}`)
    selectedUser.value = null
    await loadUsers()
    alert('User deleted successfully')
  } catch (error) {
    console.error('Error while deleting user:', error)
    alert(`Failed to delete user: ${(error as ApiError).userMessage ?? 'Unexpected server error'}`)
  }
}

const deleteSelectedUser = () => {
  if(!selectedUser.value) return
  deleteUserById(selectedUser.value.id)
}

const updateUser = async (payload: Record<string, string>) => {
  if (!selectedUser.value) return

  try {
    await apiClient.put(`/users/${selectedUser.value.id}`, {
      name: payload.name,
      email: payload.email,
      phoneNumber: payload.phoneNumber,
      role: payload.role,
      specialization: payload.specialization,
    })
    closeForm()
    await loadUsers()
    alert('User updated successfully')
  } catch (error) {
    console.error('Error while updating user:', error)
    alert(`Failed to update user: ${(error as ApiError).userMessage ?? 'Unexpected server error'}`)
  }
}

const submitUser = async (payload: Record<string, string>) => {
  if (formAction.value === 'update') {
    await updateUser(payload)
  } else {
    await addUser(payload)
  }
}

const openUpdateForm = (user: UserSectionRow) => {
  selectedUser.value = user
  formAction.value = 'update'
  formInitialData.value = {
    name: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
    specialization: user.specialization,
  }
  isFormVisible.value = true

}

const updateSelectedUser = () => {
  if (!selectedUser.value) return
  activeButton.value = 'update'
  openUpdateForm(selectedUser.value)
}

const closeForm = () => {
  isFormVisible.value = false;
  formInitialData.value = null;
};

onMounted(() => {
  loadUsers()
})
</script>

<template>
  <div class="users-page">
    <div class="toolbar">
      <button class="toolbar-button" :class="{ active: activeButton === 'save' }" @click="activeButton = 'save'">
        <span>Save</span>
      </button>

      <button class="toolbar-button" :class="{ active: activeButton === 'add' }" @click="openAddForm">
        <span>Add</span>
      </button>

      <button class="toolbar-button" :class="{ active: activeButton === 'delete' }" :disabled="!selectedUser" @click="deleteSelectedUser">
          <span>Delete</span>
      </button>

      <button class="toolbar-button" :class="{ active: activeButton === 'update' }" :disabled="!selectedUser" @click="updateSelectedUser">
          <span>Update</span>
      </button>
    </div>

    <DataTable
      :value="users"
      v-model:selection="selectedUser"
      selectionMode="single"
      :rowClass="(row: UserSectionRow) => ({ 'selected-user-row': row.id === selectedUser?.id })"
      tableStyle="min-width: 50rem"
    >
      <Column field="id" header="ID" />
      <Column field="name" header="Name" />
      <Column field="email" header="Email" />
      <Column field="role" header="Role" />
      <Column field="specialization" header="Specialization" />
      <Column field="phoneNumber" header="Phone Number" />
    </DataTable>

    <FormLayout
      :visible="isFormVisible"
      mode="user"
      :action="formAction"
      :initial-data="formInitialData"
      @close="closeForm"
      @submit="submitUser"
    />
  </div>
</template>

<style scoped>
:deep(.selected-user-row) {
  background: #dbeafe !important;
}
</style>
