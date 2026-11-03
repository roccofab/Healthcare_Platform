<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import { fetchInvoicesByDate, createInvoice, updateInvoice, deleteInvoice, type InvoiceTableRow } from '../api/invoices'

const getRequestErrorMessage = (err: unknown, fallback: string) => {
  if (typeof err === 'object' && err !== null && 'userMessage' in err && typeof err.userMessage === 'string') {
    return err.userMessage
  }
  return fallback
}

const toast = useToast()
const paymentOptions = ['CASH', 'CREDIT_CARD', 'BANK_TRANSFER', 'CHECK', 'OTHER']

// Build a local YYYY-MM-DD value without shifting the date to UTC.
const getLocalDate = () => {
  const today = new Date()
  const offset = today.getTimezoneOffset()
  return new Date(today.getTime() - offset * 60 * 1000).toISOString().slice(0, 10)
}

const invoices = ref<InvoiceTableRow[]>([])
const selectedInvoice = ref<InvoiceTableRow | null>(null)
const selectedDate = ref(getLocalDate())
const loading = ref(false)
const error = ref<string | null>(null)
const isFormVisible = ref(false)
const formAction = ref<'add' | 'update'>('add')
const activeButton = ref<'save' | 'add' | 'delete' | 'update' | 'print' | null>(null)
const formData = ref({ appointmentId: 0, invoiceDate: selectedDate.value, total: 0, notes: '', status: 'PENDING' as InvoiceTableRow['status'], paymentMethod: 'CREDIT_CARD' })

const rowClass = (row: InvoiceTableRow) => ({
  'selected-invoice-row': selectedInvoice.value?.id === row.id,
})

const loadInvoices = async (date: string) => {
  loading.value = true
  error.value = null

  try {
    invoices.value = await fetchInvoicesByDate(date)
  } catch (err) {
    error.value = 'Errore nel caricamento delle fatture'
    console.error(err)
  } finally {
    loading.value = false
  }
}

const searchByDate = () => {
  loadInvoices(selectedDate.value)
}

const openAddForm = () => {
  activeButton.value = 'add'
  formAction.value = 'add'
  formData.value = {
    appointmentId: 0,
    invoiceDate: selectedDate.value,
    total: 0,
    notes: '',
    status: 'PENDING',
    paymentMethod: 'CREDIT_CARD',
  }
  isFormVisible.value = true
}

const openUpdateForm = () => {
  if (!selectedInvoice.value) {
    toast.add({ severity: 'warn', summary: 'Attenzione', detail: 'Seleziona una fattura', life: 3000 })
    return
  }

  activeButton.value = 'update'
  formAction.value = 'update'
  formData.value = {
    appointmentId: selectedInvoice.value.appointmentId,
    invoiceDate: selectedInvoice.value.invoiceDate,
    total: selectedInvoice.value.total,
    notes: selectedInvoice.value.notes ?? '',
    status: selectedInvoice.value.status,
    paymentMethod: selectedInvoice.value.paymentMethod ?? 'CREDIT_CARD',
  }
  isFormVisible.value = true
}

const closeForm = () => {
  isFormVisible.value = false
}

// Use the selected action to create or update an invoice, then reload the date.
const submitForm = async () => {
  try {
    if (!formData.value.appointmentId || !formData.value.invoiceDate || !formData.value.total) {
      toast.add({ severity: 'warn', summary: 'Attenzione', detail: 'Compila tutti i campi obbligatori', life: 3000 })
      return
    }

    if (formAction.value === 'add') {
      await createInvoice({
        appointmentId: Number(formData.value.appointmentId),
        invoiceDate: formData.value.invoiceDate,
        total: Number(formData.value.total),
        status: formData.value.status,
        notes: formData.value.notes,
        paymentMethod: formData.value.paymentMethod,
      })
      selectedDate.value = formData.value.invoiceDate
      toast.add({ severity: 'success', summary: 'Successo', detail: 'Fattura creata', life: 3000 })
    } else if (selectedInvoice.value) {
      await updateInvoice(selectedInvoice.value.id, {
        invoiceDate: formData.value.invoiceDate,
        total: Number(formData.value.total),
        status: formData.value.status,
        notes: formData.value.notes,
      })
      selectedDate.value = formData.value.invoiceDate
      toast.add({ severity: 'success', summary: 'Successo', detail: 'Fattura aggiornata', life: 3000 })
    }

    closeForm()
    await loadInvoices(selectedDate.value)
    selectedInvoice.value = null
  } catch (err) {
    error.value = getRequestErrorMessage(err, 'Errore nel salvataggio della fattura')
    console.error(err)
  }
}

const deleteSelectedInvoice = async () => {
  if (!selectedInvoice.value) {
    toast.add({ severity: 'warn', summary: 'Attenzione', detail: 'Seleziona una fattura', life: 3000 })
    return
  }

  try {
    await deleteInvoice(selectedInvoice.value.id)
    toast.add({ severity: 'success', summary: 'Successo', detail: 'Fattura eliminata', life: 3000 })
    await loadInvoices(selectedDate.value)
    selectedInvoice.value = null
  } catch (err) {
    error.value = 'Errore nell\'eliminazione della fattura'
    console.error(err)
  }
}

// Render the selected invoice in a separate window for printing.
const printSelectedInvoice = () => {
  if (!selectedInvoice.value) {
    toast.add({ severity: 'warn', summary: 'Attenzione', detail: 'Please Select one Invoice to print', life: 3000 })
    return
  }

  const invoice = selectedInvoice.value
  const printWindow = window.open('', '', 'height=600,width=900')

  if (!printWindow) {
    return
  }

  const htmlContent = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <title>Fattura #${invoice.id}</title>
    <style>
      body { font-family: 'Arial', sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
      .container { max-width: 800px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
      .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
      .header h1 { margin: 0; color: #333; font-size: 28px; }
      .header p { margin: 5px 0; color: #666; }
      .invoice-details { margin-bottom: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
      .detail-section { background-color: #f9f9f9; padding: 15px; border-radius: 5px; }
      .detail-section p { margin: 8px 0; line-height: 1.6; }
      .detail-section strong { color: #333; }
      .total-section { grid-column: 1 / -1; background-color: #e8f4f8; padding: 20px; border-radius: 5px; text-align: right; }
      .total-amount { font-size: 24px; font-weight: bold; color: #2c3e50; margin-top: 10px; }
      .status { padding: 8px 15px; border-radius: 5px; display: inline-block; font-weight: bold; margin-top: 10px; }
      .status.PAID { background: #d1fae5; color: #065f46; }
      .status.PENDING { background: #fef3c7; color: #92400e; }
      .status.OVERDUE { background: #fee2e2; color: #7f1d1d; }
      .status.CANCELED { background: #e5e7eb; color: #374151; }
      .footer { margin-top: 30px; text-align: center; color: #999; font-size: 12px; border-top: 1px solid #eee; padding-top: 20px; }
      @media print { body { background-color: white; } .container { box-shadow: none; } }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FATTURA</h1>
        <p>Fattura #${invoice.id}</p>
      </div>
      <div class="invoice-details">
        <div class="detail-section">
          <p><strong>Data Emissione:</strong><br>${invoice.invoiceDate}</p>
          <p><strong>Paziente:</strong><br>${invoice.patientName}</p>
        </div>
        <div class="detail-section">
          <p><strong>Dottore:</strong><br>${invoice.doctorName}</p>
          <p><strong>Appuntamento ID:</strong><br>${invoice.appointmentId}</p>
        </div>
        <div class="total-section">
          <p><strong>Importo Totale:</strong></p>
          <div class="total-amount">€${invoice.total.toFixed(2)}</div>
          <span class="status ${invoice.status}">${invoice.status}</span>
        </div>
      </div>
      ${invoice.notes ? '<div class="detail-section"><strong>Note:</strong><br>' + invoice.notes + '</div>' : ''}
      <div class="footer">
        <p>Questa è una fattura generata dal sistema di gestione sanitaria</p>
        <p>Data di stampa: ${new Date().toLocaleString('it-IT')}</p>
      </div>
    </div>
  </body>
</html>`

  printWindow.document.write(htmlContent)
  printWindow.document.close()
  setTimeout(() => printWindow.print(), 250)
}

onMounted(() => {
  loadInvoices(selectedDate.value)
})
</script>

<template>
  <div class="w-full">
    <Toast />
    <div class="billing-page">
      <div class="toolbar">
        <button class="toolbar-button" :class="{ active: activeButton === 'save' }" @click="submitForm">
          <span>Save</span>
        </button>

        <button class="toolbar-button" :class="{ active: activeButton === 'add' }" @click="openAddForm">
          <span>Add</span>
        </button>

        <button class="toolbar-button" :class="{ active: activeButton === 'delete' }" :disabled="!selectedInvoice" @click="deleteSelectedInvoice">
          <span>Delete</span>
        </button>

        <button class="toolbar-button" :class="{ active: activeButton === 'update' }" :disabled="!selectedInvoice" @click="openUpdateForm">
          <span>Update</span>
        </button>

        <button class="toolbar-button" :class="{ active: activeButton === 'print' }" :disabled="!selectedInvoice" @click="printSelectedInvoice">
          <span>Print</span>
        </button>
      </div>

      <div class="mb-4 flex flex-wrap items-end gap-3">
        <div>
          <label for="invoiceDate" class="block text-sm font-medium text-gray-700">Seleziona data</label>
          <input id="invoiceDate" type="date" v-model="selectedDate" class="mt-1 rounded border border-gray-300 px-3 py-2" />
        </div>

        <button class="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700" @click="searchByDate">
          Filtra
        </button>
      </div>

      <DataTable
        :value="invoices"
        v-model:selection="selectedInvoice"
        selectionMode="single"
        :rowClass="rowClass"
        :loading="loading"
        tableStyle="min-width: 50rem"
      >
        <Column field="id" header="ID" />
        <Column field="appointmentId" header="Appointment ID" />
        <Column field="invoiceDate" header="Invoice Date" />
        <Column field="patientName" header="Patient" />
        <Column field="doctorName" header="Doctor" />
        <Column field="total" header="Total" />
        <Column field="status" header="Status" />
        <Column field="paymentMethod" header="Payment Method" />
      </DataTable>

      <div v-if="isFormVisible" class="form-overlay" @click.self="closeForm">
        <div class="form-card" role="dialog" aria-modal="true" aria-label="Invoice form">
          <button class="close-button" type="button" aria-label="Close form" @click="closeForm">×</button>
          <div class="form-title">
            {{ formAction === 'update' ? 'Update' : 'Add' }} Invoice
          </div>
          <div class="form-grid">
            <label class="field">
              <span>Invoice Date</span>
              <input v-model="formData.invoiceDate" type="date" required />
            </label>
            <label class="field">
              <span>Appointment ID</span>
              <input v-model.number="formData.appointmentId" type="number" />
            </label>
            <label class="field">
              <span>Total</span>
              <input v-model.number="formData.total" type="number" step="0.01" />
            </label>
            <label class="field field-wide">
              <span>Notes</span>
              <textarea v-model="formData.notes" placeholder="Invoice notes" />
            </label>
            <label class="field">
              <span>Status</span>
              <select v-model="formData.status">
                <option value="PENDING">PENDING</option>
                <option value="PAID">PAID</option>
                <option value="OVERDUE">OVERDUE</option>
                <option value="CANCELED">CANCELED</option>
              </select>
            </label>
            <label class="field">
              <span>Payment Method</span>
              <select v-model="formData.paymentMethod">
                <option v-for="method in paymentOptions" :key="method" :value="method">{{ method }}</option>
              </select>
            </label>
          </div>
          <div class="form-actions">
            <button class="secondary-button" type="button" @click="closeForm">Cancel</button>
            <button class="primary-button" type="button" @click="submitForm">{{ formAction === 'update' ? 'Update' : 'Add' }}</button>
          </div>
        </div>
      </div>

      <div v-if="error" class="mt-4 rounded border border-red-300 bg-red-50 p-3 text-red-700">
        {{ error }}
      </div>
    </div>
  </div>
</template>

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

:deep(.selected-invoice-row) {
  background: #dbeafe !important;
}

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

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.4rem;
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
</style>
