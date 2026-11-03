<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

type FormMode = 'patient' | 'doctor' | 'user' | 'appointment'
type FormAction = 'add' | 'update'

type FormPayload = {
  name: string
  email: string
  phoneNumber: string
  fiscalCode?: string
  specialization?: string
  role?: string
  date?: string
  startTime?: string
  patientName?: string
  doctorName?: string
  description?: string
  status?: 'SCHEDULED' | 'COMPLETED' | 'CANCELED'
  paymentMethod?: string
}

const props = withDefaults(
  defineProps<{
    visible: boolean
    mode: FormMode
    action?: FormAction
    initialData?: Partial<FormPayload> | null
  }>(),
  {
    visible: false,
    mode: 'patient',
    action: 'add',
    initialData: null,
  },
)

const emit = defineEmits<{
  (event: 'close'): void
  (event: 'submit', payload: FormPayload): void
}>()

const emptyForm = (): FormPayload => ({
  name: '',
  email: '',
  phoneNumber: '',
  fiscalCode: '',
  specialization: '',
  role: 'EMPLOYEE',
  paymentMethod: '',
})

const form = reactive<FormPayload>(emptyForm())
const validationMessage = ref('')

const resetForm = () => Object.assign(form, emptyForm())

// Populate only the fields supported by the active form mode.
const populateForm = () => {
  resetForm()
  if (props.initialData && props.mode === 'user') {
    Object.assign(form, {
      name: props.initialData.name ?? '',
      email: props.initialData.email ?? '',
      phoneNumber: props.initialData.phoneNumber ?? '',
      specialization: props.initialData.specialization ?? '',
      role: props.initialData.role ?? 'EMPLOYEE',
    })
  } else if (props.mode === 'appointment' && props.initialData) {
    Object.assign(form, {
      date: props.initialData.date ?? '',
      startTime: props.initialData.startTime ?? '',
      patientName: props.initialData.patientName ?? '',
      doctorName: props.initialData.doctorName ?? '',
      description: props.initialData.description ?? '',
      status: props.initialData.status ?? 'SCHEDULED',
      paymentMethod: props.initialData.paymentMethod ?? '',
    })
  }
}

// Keep the local form state in sync with dialog visibility and edited data.
watch(() => props.visible, (isVisible) => {
  if (isVisible) populateForm()
  else resetForm()
})

watch(() => props.initialData, () => {
  if (props.visible) populateForm()
}, { deep: true })

const isPatientForm = computed(() => props.mode === 'patient')
const isDoctorForm = computed(() => props.mode === 'doctor')
const isUserForm = computed(() => props.mode === 'user')
const isAppointmentForm = computed(() => props.mode === 'appointment')

const closeForm = () => {
  validationMessage.value = ''
  emit('close')
}

// Normalize input before applying mode-specific validation and emitting it.
const submitForm = () => {
  validationMessage.value = ''

  const trimmedPayload: FormPayload = {
    name: form.name.trim(),
    email: form.email.trim(),
    phoneNumber: form.phoneNumber.trim(),
    fiscalCode: form.fiscalCode?.trim() ?? '',
    specialization: form.specialization?.trim() ?? '',
    role: form.role?.trim() ?? 'EMPLOYEE',
    date: form.date?.trim() ?? '',
    startTime: form.startTime?.trim() ?? '',
    patientName: form.patientName?.trim() ?? '',
    doctorName: form.doctorName?.trim() ?? '',
    description: form.description?.trim() ?? '',
    status: form.status ?? 'SCHEDULED',
    paymentMethod: form.paymentMethod?.trim() ?? '',
  }

  if (!isAppointmentForm.value && !trimmedPayload.name) {
    validationMessage.value = 'Name is required'
    return
  }

  if (isPatientForm.value && !trimmedPayload.email && !trimmedPayload.phoneNumber) {
    validationMessage.value = 'Insert at least one contact information'
    return
  }

  if (isDoctorForm.value && !trimmedPayload.phoneNumber) {
    validationMessage.value = 'Phone Number is required'
    return
  }

  if (isUserForm.value && (!trimmedPayload.email || !trimmedPayload.phoneNumber)) {
    validationMessage.value = 'Email and Phone Number are required'
    return
  }

  if (isAppointmentForm.value && (!trimmedPayload.date || !trimmedPayload.startTime || !trimmedPayload.patientName || !trimmedPayload.doctorName || !trimmedPayload.description)) {
    validationMessage.value = 'please fill in all required fields'
    return
  }

  emit('submit', trimmedPayload)
}
</script>

<template>
  <div v-if="visible" class="form-overlay" @click.self="closeForm">
    <div class="form-card" role="dialog" aria-modal="true" aria-label="Add record form">
      <button class="close-button" type="button" aria-label="Close form" @click="closeForm">
        ×
      </button>

      <div class="form-title">
        {{ isAppointmentForm ? `${props.action === 'update' ? 'Update' : 'Add'} Appointment` : isUserForm ? `${props.action === 'update' ? 'Update' : 'Add'} User` : isPatientForm ? 'Add Patient' : isDoctorForm ? 'Add Doctor' : 'Add User' }}
      </div>

      <div class="form-grid">
        <template v-if="isAppointmentForm">
          <label class="field">
            <span>Date</span>
            <input v-model="form.date" type="date" />
          </label>

          <label class="field">
            <span>Start time</span>
            <input v-model="form.startTime" type="time" />
          </label>

          <label class="field">
            <span>Patient name</span>
            <input v-model="form.patientName" type="text" placeholder="Full patient name" />
          </label>

          <label class="field">
            <span>Doctor name</span>
            <input v-model="form.doctorName" type="text" placeholder="Full doctor name" />
          </label>

          <label class="field field-wide">
            <span>Description</span>
            <textarea v-model="form.description" placeholder="Appointment description" />
          </label>

          <label class="field">
            <span>Status</span>
            <select v-model="form.status">
              <option value="SCHEDULED">Scheduled</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELED">Canceled</option>
            </select>
          </label>

          <label class="field">
            <span>Payment Method</span>
            <select v-model="form.paymentMethod">
              <option value="">-</option>
              <option value="CASH">CASH</option>
              <option value="CREDIT_CARD">CREDIT_CARD</option>
              <option value="BANK_TRANSFER">BANK_TRANSFER</option>
              <option value="CHECK">CHECK</option>
              <option value="OTHER">OTHER</option>
            </select>
          </label>
        </template>

        <template v-else>
        <label class="field">
          <span>Name</span>
          <input v-model="form.name" type="text" placeholder="Enter name" />
        </label>

        <label class="field">
          <span>Email</span>
          <input
            v-model="form.email"
            type="email"
            placeholder="Enter email"
            :required="isUserForm"
          />
        </label>

        <label class="field">
          <span>Phone Number</span>
          <input
            v-model="form.phoneNumber"
            type="tel"
            placeholder="Enter phone number"
            :required="!isPatientForm"
          />
        </label>

        <label v-if="isPatientForm" class="field">
          <span>Fiscal Code</span>
          <input v-model="form.fiscalCode" type="text" placeholder="Enter fiscal code" />
        </label>

        <label v-if="isDoctorForm || isUserForm" class="field">
          <span>Specialization</span>
          <input
            v-model="form.specialization"
            type="text"
            placeholder="Enter specialization"
          />
        </label>

        <label v-if="isUserForm" class="field">
          <span>Role</span>
          <select v-model="form.role">
            <option value="ADMIN">ADMIN</option>
            <option value="EMPLOYEE">EMPLOYEE</option>
          </select>
        </label>
        </template>
      </div>

      <p v-if="validationMessage" class="validation-message" role="alert">
        {{ validationMessage }}
      </p>

      <div class="form-actions">
        <button class="secondary-button" type="button" @click="closeForm">Cancel</button>
        <button class="primary-button" type="button" @click="submitForm">{{ props.action === 'update' ? 'Update' : 'Add' }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.form-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(2px);
}

.form-card {
  position: relative;
  width: min(560px, calc(100vw - 32px));
  padding: 1.5rem 1.5rem 1.2rem;
  border-radius: 18px;
  background: #ffffff;
  border: 1px solid #dbe3ee;
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.2);
}

.close-button {
  position: absolute;
  top: 0.8rem;
  right: 0.9rem;
  width: 2rem;
  height: 2rem;
  border: none;
  border-radius: 999px;
  background: #eef2ff;
  color: #0f172a;
  font-size: 1.4rem;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.close-button:hover {
  background: #e2e8f0;
}

.form-title {
  margin: 0 0 1.2rem;
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  color: #334155;
  font-size: 0.9rem;
  font-weight: 600;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  min-height: 44px;
  padding: 0.75rem 0.9rem;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.95rem;
  box-sizing: border-box;
}

.field textarea {
  min-height: 90px;
  resize: vertical;
}

.field-wide {
  grid-column: 1 / -1;
}

.field input:focus,
.field select:focus {
  outline: 2px solid rgba(59, 130, 246, 0.2);
  border-color: #3b82f6;
}

.field:last-child,
.field:nth-child(3) {
  grid-column: 1 / -1;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.4rem;
}

.validation-message {
  margin: 1rem 0 0;
  color: #b91c1c;
  font-size: 0.9rem;
  font-weight: 600;
}

.primary-button,
.secondary-button {
  min-width: 112px;
  min-height: 42px;
  padding: 0.75rem 1.1rem;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.primary-button {
  background: #2563eb;
  color: #ffffff;
}

.secondary-button {
  background: #e2e8f0;
  color: #0f172a;
}

.primary-button:hover,
.secondary-button:hover {
  transform: translateY(-1px);
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
