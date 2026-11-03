<template>
  <div class="w-full">
    <Toast />
    <div class="appointments-page">
      <div class="toolbar">
        <button class="toolbar-button" :class="{ active: activeButton === 'save' }" @click="activeButton = 'save'">
          <span>Save</span>
        </button>

        <button class="toolbar-button" :class="{ active: activeButton === 'add' }" @click="openAddForm">
          <span>Add</span>
        </button>

        <button class="toolbar-button" :class="{ active: activeButton === 'delete' }" :disabled="!selectedAppointment" @click="deleteSelectedAppointment">
          <span>Delete</span>
        </button>

        <button class="toolbar-button" :class="{ active: activeButton === 'update' }" :disabled="!selectedAppointment" @click="updateSelectedAppointment">
          <span>Update</span>
        </button>
      </div>

      <div class="mb-4 flex flex-wrap items-end gap-3">
        <div>
          <label for="appointmentDate" class="block text-sm font-medium text-gray-700">Seleziona data</label>
          <input
            id="appointmentDate"
            type="date"
            v-model="selectedDate"
            class="mt-1 rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <button
          class="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          @click="searchByDate"
        >
          Filtra
        </button>
      </div>

      <DataTable
        :value="appointments"
        v-model:selection="selectedAppointment"
        selectionMode="single"
        :rowClass="rowClass"
        :loading="loading"
        tableStyle="min-width: 50rem"
      >
        <Column field="id" header="ID" />
        <Column field="date" header="Date" />
        <Column field="time" header="Time" />
        <Column field="patient" header="Patient" />
        <Column field="doctor" header="Doctor" />
        <Column field="status" header="Status" />
        <Column field="paid" header="PAID">
          <template #body="slotProps">
            <span>{{ slotProps.data.paid || '' }}</span>
          </template>
        </Column>
        <Column field="paymentMethod" header="Payment Method">
          <template #body="slotProps">
            <span>{{ slotProps.data.paymentMethod || '' }}</span>
          </template>
        </Column>
      </DataTable>

      <FormLayout
        :visible="isFormVisible"
        mode="appointment"
        :action="formAction"
        :initial-data="formInitialData"
        @close="closeForm"
        @submit="submitAppointment"
      />

      <InvoiceReminder
        :visible="isInvoiceReminderVisible"
        @ok="goToBilling"
        @close="closeInvoiceReminder"
      />

      <div v-if="error" class="mt-4 rounded border border-red-300 bg-red-50 p-3 text-red-700">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Toast from 'primevue/toast';
import { useToast } from 'primevue/usetoast';
import { fetchAppByDate, type AppointmentTableRow } from '../api/fetchData';
import FormLayout from '@/components/layout/formLayout.vue';
import InvoiceReminder from '@/components/layout/InvoiceReminder.vue';
import { createAppointment, deleteAppointment, updateAppointment } from '@/api/post_appointments';
import { getUserIdFromToken } from '@/utils/auth';

const toast = useToast();
const router = useRouter();
const invoicePaymentMethods = new Set(['CASH', 'CREDIT_CARD', 'BANK_TRANSFER', 'OTHER', 'CHECK']);

interface AppointmentWithPaid extends AppointmentTableRow {
  paid: string | null
  paymentMethod: string | null
}

// Build a local YYYY-MM-DD value without shifting the date to UTC.
const getLocalDate = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  return new Date(today.getTime() - offset * 60 * 1000).toISOString().slice(0, 10);
};

const appointments = ref<AppointmentWithPaid[]>([]);
const selectedDate = ref(getLocalDate());
const activeButton = ref<'save' | 'add' | 'delete' | 'update' | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const selectedAppointment = ref<AppointmentWithPaid | null>(null);
const isFormVisible = ref(false);
const isInvoiceReminderVisible = ref(false);
const formAction = ref<'add' | 'update'>('add');
const formInitialData = ref<Record<string, string> | null>(null);

const rowClass = (row: AppointmentWithPaid) => ({ 'selected-appointment-row': row.id === selectedAppointment.value?.id });

const shouldRemindToAddInvoice = (status: string, paymentMethod: string) => {
  const normalizedStatus = status.trim().toUpperCase();
  const normalizedPaymentMethod = paymentMethod.trim().toUpperCase();
  return normalizedStatus === 'COMPLETED' || invoicePaymentMethods.has(normalizedPaymentMethod);
};

const openAddForm = () => {
  activeButton.value = 'add';
  formAction.value = 'add';
  formInitialData.value = null;
  isFormVisible.value = true;
};

const openUpdateForm = (appointment: AppointmentWithPaid) => {
  selectedAppointment.value = appointment;
  formAction.value = 'update';
  formInitialData.value = {
    date: appointment.date,
    startTime: appointment.startTime,
    patientName: appointment.patient,
    doctorName: appointment.doctor,
    description: appointment.description,
    status: appointment.status.toUpperCase() === 'COMPLETED' ? 'COMPLETED' : appointment.status.toUpperCase() === 'CANCELED' ? 'CANCELED' : 'SCHEDULED',
    paymentMethod: appointment.paymentMethod ?? '',
  };
  isFormVisible.value = true;
};

const updateSelectedAppointment = () => {
  if (!selectedAppointment.value) return;
  activeButton.value = 'update';
  openUpdateForm(selectedAppointment.value);
};

const closeForm = () => {
  isFormVisible.value = false;
  formInitialData.value = null;
};

const closeInvoiceReminder = () => {
  isInvoiceReminderVisible.value = false;
};

const goToBilling = () => {
  closeInvoiceReminder();
  void router.push({ name: 'billing' });
};

// Save the appointment, then refresh the list for the selected date.
const submitAppointment = async (payload: Record<string, string>) => {
  try {
    const appointmentPayload = {
      patientName: payload.patientName,
      doctorName: payload.doctorName,
      description: payload.description,
      date: payload.date,
      startTime: payload.startTime,
      status: payload.status as 'SCHEDULED' | 'COMPLETED' | 'CANCELED',
      paymentMethod: payload.paymentMethod || '',
      createdById: getUserIdFromToken() ?? undefined,
    };
    let showInvoiceReminder = false;
    if (formAction.value === 'update' && selectedAppointment.value) {
      await updateAppointment(selectedAppointment.value.id, appointmentPayload);
    } else {
      await createAppointment(appointmentPayload);
      showInvoiceReminder = shouldRemindToAddInvoice(
        appointmentPayload.status,
        appointmentPayload.paymentMethod,
      );
    }
    closeForm();
    await loadAppointments(selectedDate.value);
    isInvoiceReminderVisible.value = showInvoiceReminder;
  } catch (err) {
    error.value = 'Errore durante il salvataggio dell\'appuntamento.';
    console.error(err);
  }
};

const deleteAppointmentById = async (id: number) => {
  if (!confirm('Confirm to Delete Appointment?')) return;
  try {
    await deleteAppointment(id);
    selectedAppointment.value = null;
    await loadAppointments(selectedDate.value);
  } catch (err) {
    error.value = 'Error occured while deleting appointment';
    console.error(err);
  }
};

const deleteSelectedAppointment = async () => {
  if (selectedAppointment.value) await deleteAppointmentById(selectedAppointment.value.id);
};

// Load one day's appointments and derive the payment display from each status.
const loadAppointments = async (date: string) => {
  loading.value = true;
  error.value = null;

  try {
    const data = await fetchAppByDate(date);
    appointments.value = data.map((apt: AppointmentTableRow) => {
      const status = (apt.status ?? '').toUpperCase();
      const paymentMethod = (apt.paymentMethod ?? null) || null;
      const paid = status === 'SCHEDULED' || status === 'CANCELED' ? null : paymentMethod;
      return {
        ...apt,
        paymentMethod,
        paid,
      } as AppointmentWithPaid;
    });
  } catch (err) {
    error.value = 'Error occured while loading appointments.';
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const searchByDate = async () => {
  await loadAppointments(selectedDate.value);
};

onMounted(async () => {
  await loadAppointments(getLocalDate());
});
</script>

<style scoped>
.table-action {
  border: 0;
  background: transparent;
  color: #2563eb;
  cursor: pointer;
  font-weight: 600;
  margin-right: 0.75rem;
}

.table-action--danger {
  color: #b91c1c;
}

:deep(.selected-appointment-row) {
  background: #dbeafe !important;
}
</style>
