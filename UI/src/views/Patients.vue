<script setup lang="ts">
import { ref, watch } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import FormLayout from '@/components/layout/formLayout.vue'
import apiClient from '@/api/axios_client'
import {
  fetchFiscalCodes,
  fetchPatientRawByFiscalCode,
  updatePatient,
  deletePatientById,
  fetchPatients,
  type PatientSectionRow,
} from '@/api/fetchData'

const patients = ref<PatientSectionRow[]>([])
const selectedFiscalCode = ref('')
const fiscalCodeSuggestions = ref<string[]>([])
const allFiscalCodes = ref<string[]>([])
const patient = ref<Record<string, unknown> | null>(null)
const patientLoaded = ref(false)
const patientNotFound = ref(false)
const editingPatient = ref<Record<string, unknown> | null>(null)
const isAddFormVisible = ref(false)

const loadPatients = async () => {
  patients.value = await fetchPatients()
}

const resetPatientState = () => {
  patient.value = null
  editingPatient.value = null
  patientLoaded.value = false
  patientNotFound.value = false
}

const loadFiscalCodes = async () => {
  allFiscalCodes.value = await fetchFiscalCodes()
  fiscalCodeSuggestions.value = [...allFiscalCodes.value]
}

const searchFiscalCodes = (event: { query: string }) => {
  const query = event.query?.toLowerCase() ?? ''
  fiscalCodeSuggestions.value = query
    ? allFiscalCodes.value.filter((fc) => fc.toLowerCase().includes(query))
    : [...allFiscalCodes.value]
}

// Resolve a patient only when the selected code belongs to the loaded suggestions.
watch(selectedFiscalCode, async (newFiscalCode) => {
  if (!newFiscalCode) {
    resetPatientState()
    return
  }

  if (!allFiscalCodes.value.includes(newFiscalCode)) {
    patient.value = null
    editingPatient.value = null
    patientLoaded.value = false
    patientNotFound.value = false
    return
  }

  const data = await fetchPatientRawByFiscalCode(newFiscalCode)
  if (data) {
    patient.value = data
    editingPatient.value = { ...data }
    patientLoaded.value = true
    patientNotFound.value = false
  } else {
    resetPatientState()
    patientNotFound.value = true
  }
})

const handleDelete = async () => {
  if (!confirm('Confirm to Delete the Patient? Yes No')) {
    return
  }

  const patientId = patient.value?.id as number | undefined
  if (!patientId) return

  const success = await deletePatientById(patientId)
  if (success) {
    alert('Patient deleted successfully')
    patient.value = null
    editingPatient.value = null
    patientLoaded.value = false
    selectedFiscalCode.value = ''
    await loadFiscalCodes()
    await loadPatients()
  } else {
    alert('Failed to delete patient')
  }
}

const handleSave = async () => {
  const patientId = editingPatient.value?.id as number | undefined
  if (!patientId) return

  const data = editingPatient.value!
  const updated = await updatePatient(patientId, {
    name: data.name as string,
    fiscalCode: data.fiscalCode as string,
    email: data.email as string | null,
    phoneNumber: data.phoneNumber as string | null,
  })

  if (updated) {
    patient.value = updated
    editingPatient.value = { ...updated }
    selectedFiscalCode.value = (updated.fiscalCode as string) ?? selectedFiscalCode.value
    alert('Patient updated successfully')
    await loadFiscalCodes()
    await loadPatients()
  } else {
    alert('Failed to update patient')
  }
}

const getUserId = () => {
  const user = patient.value?.user as Record<string, unknown> | undefined
  return user?.id ?? 'N/A'
}

// Create the linked user first, then create the patient record with its user ID.
const addPatient = async (payload: Record<string, string>) => {
  try {
    const userResponse = await apiClient.post('/users', {
      name: payload.name,
      email: payload.email,
      phoneNumber: payload.phoneNumber,
      password: 'Password123!',
      role: 'EMPLOYEE',
      specialization: 'Employee Administrative',
    })

    const newUserId = userResponse.data?.id
    if (!newUserId) {
      throw new Error('User creation failed')
    }

    await apiClient.post('/patient', {
      name: payload.name,
      fiscalCode: payload.fiscalCode,
      email: payload.email,
      phoneNumber: payload.phoneNumber,
      userId: newUserId,
    })

    isAddFormVisible.value = false
    await loadPatients()
    await loadFiscalCodes()
    alert('Patient added successfully')
  } catch (error) {
    console.error('Error while creating patient:', error)
    alert('Failed to add patient')
  }
}

loadFiscalCodes()
loadPatients()
</script>

<template>
  <div class="patients-page">
    <div class="toolbar">
      <button class="toolbar-button" @click="handleSave" :disabled="!patientLoaded">
        <span>Save</span>
      </button>

      <button class="toolbar-button" @click="isAddFormVisible = true">
        <span>Add</span>
      </button>

      <button class="toolbar-button" @click="handleDelete" :disabled="!patientLoaded">
        <span>Delete</span>
      </button>
    </div>

    <div class="flex justify-center">
      <AutoComplete
        v-model="selectedFiscalCode"
        :suggestions="fiscalCodeSuggestions"
        @complete="searchFiscalCodes"
        placeholder="Type a Fiscal Code..."
        inputClass="w-full md:w-56"
        :scrollHeight="'14rem'"
        :inputStyle="{ width: '74rem', height: '3.5rem', margin: '1rem' }"
        forceSelection
      />
    </div>

    <div v-if="patientNotFound" class="text-center text-red-500 mt-4">
      No patient found with this fiscal code.
    </div>

    <DataTable
      v-if="patientLoaded && editingPatient"
      :value="[editingPatient!]"
      tableStyle="min-width: 50rem"
      editMode="cell"
    >
      <Column field="id" header="ID" />
      <Column field="name" header="Name">
        <template #editor="{ field }">
          <input v-model="editingPatient![field as string]" class="border px-2 py-1 rounded" />
        </template>
      </Column>
      <Column field="fiscalCode" header="Fiscal Code">
        <template #editor="{ field }">
          <input v-model="editingPatient![field as string]" class="border px-2 py-1 rounded" />
        </template>
      </Column>
      <Column field="email" header="Email">
        <template #editor="{ field }">
          <input v-model="editingPatient![field as string]" class="border px-2 py-1 rounded" />
        </template>
      </Column>
      <Column field="phoneNumber" header="Phone Number">
        <template #editor="{ field }">
          <input v-model="editingPatient![field as string]" class="border px-2 py-1 rounded" />
        </template>
      </Column>
      <Column header="Added by User">
        <template #body>
          <span>{{ getUserId() }}</span>
        </template>
      </Column>
    </DataTable>

    <FormLayout :visible="isAddFormVisible" mode="patient" @close="isAddFormVisible = false" @submit="addPatient" />
  </div>
</template>