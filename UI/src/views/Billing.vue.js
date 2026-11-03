import { ref, onMounted } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Toast from 'primevue/toast';
import { useToast } from 'primevue/usetoast';
import { fetchInvoicesByDate, createInvoice, updateInvoice, deleteInvoice } from '../api/invoices';
const getRequestErrorMessage = (err, fallback) => {
    if (typeof err === 'object' && err !== null && 'userMessage' in err && typeof err.userMessage === 'string') {
        return err.userMessage;
    }
    return fallback;
};
const toast = useToast();
const paymentOptions = ['CASH', 'CREDIT_CARD', 'BANK_TRANSFER', 'CHECK', 'OTHER'];
// Build a local YYYY-MM-DD value without shifting the date to UTC.
const getLocalDate = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    return new Date(today.getTime() - offset * 60 * 1000).toISOString().slice(0, 10);
};
const invoices = ref([]);
const selectedInvoice = ref(null);
const selectedDate = ref(getLocalDate());
const loading = ref(false);
const error = ref(null);
const isFormVisible = ref(false);
const formAction = ref('add');
const activeButton = ref(null);
const formData = ref({ appointmentId: 0, invoiceDate: selectedDate.value, total: 0, notes: '', status: 'PENDING', paymentMethod: 'CREDIT_CARD' });
const rowClass = (row) => ({
    'selected-invoice-row': selectedInvoice.value?.id === row.id,
});
const loadInvoices = async (date) => {
    loading.value = true;
    error.value = null;
    try {
        invoices.value = await fetchInvoicesByDate(date);
    }
    catch (err) {
        error.value = 'Errore nel caricamento delle fatture';
        console.error(err);
    }
    finally {
        loading.value = false;
    }
};
const searchByDate = () => {
    loadInvoices(selectedDate.value);
};
const openAddForm = () => {
    activeButton.value = 'add';
    formAction.value = 'add';
    formData.value = {
        appointmentId: 0,
        invoiceDate: selectedDate.value,
        total: 0,
        notes: '',
        status: 'PENDING',
        paymentMethod: 'CREDIT_CARD',
    };
    isFormVisible.value = true;
};
const openUpdateForm = () => {
    if (!selectedInvoice.value) {
        toast.add({ severity: 'warn', summary: 'Attenzione', detail: 'Seleziona una fattura', life: 3000 });
        return;
    }
    activeButton.value = 'update';
    formAction.value = 'update';
    formData.value = {
        appointmentId: selectedInvoice.value.appointmentId,
        invoiceDate: selectedInvoice.value.invoiceDate,
        total: selectedInvoice.value.total,
        notes: selectedInvoice.value.notes ?? '',
        status: selectedInvoice.value.status,
        paymentMethod: selectedInvoice.value.paymentMethod ?? 'CREDIT_CARD',
    };
    isFormVisible.value = true;
};
const closeForm = () => {
    isFormVisible.value = false;
};
// Use the selected action to create or update an invoice, then reload the date.
const submitForm = async () => {
    try {
        if (!formData.value.appointmentId || !formData.value.invoiceDate || !formData.value.total) {
            toast.add({ severity: 'warn', summary: 'Attenzione', detail: 'Compila tutti i campi obbligatori', life: 3000 });
            return;
        }
        if (formAction.value === 'add') {
            await createInvoice({
                appointmentId: Number(formData.value.appointmentId),
                invoiceDate: formData.value.invoiceDate,
                total: Number(formData.value.total),
                status: formData.value.status,
                notes: formData.value.notes,
                paymentMethod: formData.value.paymentMethod,
            });
            selectedDate.value = formData.value.invoiceDate;
            toast.add({ severity: 'success', summary: 'Successo', detail: 'Fattura creata', life: 3000 });
        }
        else if (selectedInvoice.value) {
            await updateInvoice(selectedInvoice.value.id, {
                invoiceDate: formData.value.invoiceDate,
                total: Number(formData.value.total),
                status: formData.value.status,
                notes: formData.value.notes,
            });
            selectedDate.value = formData.value.invoiceDate;
            toast.add({ severity: 'success', summary: 'Successo', detail: 'Fattura aggiornata', life: 3000 });
        }
        closeForm();
        await loadInvoices(selectedDate.value);
        selectedInvoice.value = null;
    }
    catch (err) {
        error.value = getRequestErrorMessage(err, 'Errore nel salvataggio della fattura');
        console.error(err);
    }
};
const deleteSelectedInvoice = async () => {
    if (!selectedInvoice.value) {
        toast.add({ severity: 'warn', summary: 'Attenzione', detail: 'Seleziona una fattura', life: 3000 });
        return;
    }
    try {
        await deleteInvoice(selectedInvoice.value.id);
        toast.add({ severity: 'success', summary: 'Successo', detail: 'Fattura eliminata', life: 3000 });
        await loadInvoices(selectedDate.value);
        selectedInvoice.value = null;
    }
    catch (err) {
        error.value = 'Errore nell\'eliminazione della fattura';
        console.error(err);
    }
};
// Render the selected invoice in a separate window for printing.
const printSelectedInvoice = () => {
    if (!selectedInvoice.value) {
        toast.add({ severity: 'warn', summary: 'Attenzione', detail: 'Please Select one Invoice to print', life: 3000 });
        return;
    }
    const invoice = selectedInvoice.value;
    const printWindow = window.open('', '', 'height=600,width=900');
    if (!printWindow) {
        return;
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
</html>`;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 250);
};
onMounted(() => {
    loadInvoices(selectedDate.value);
});
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['close-button']} */ ;
/** @type {__VLS_StyleScopedClasses['field']} */ ;
/** @type {__VLS_StyleScopedClasses['field']} */ ;
/** @type {__VLS_StyleScopedClasses['field']} */ ;
/** @type {__VLS_StyleScopedClasses['field']} */ ;
/** @type {__VLS_StyleScopedClasses['field']} */ ;
/** @type {__VLS_StyleScopedClasses['field']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-button']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary-button']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-button']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary-button']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "w-full" },
});
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
let __VLS_0;
/** @ts-ignore @type { | typeof __VLS_components.Toast} */
Toast;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({}));
const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "billing-page" },
});
/** @type {__VLS_StyleScopedClasses['billing-page']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "toolbar" },
});
/** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.submitForm) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'save' }) },
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.openAddForm) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'add' }) },
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.deleteSelectedInvoice) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'delete' }) },
    disabled: (!__VLS_ctx.selectedInvoice),
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.openUpdateForm) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'update' }) },
    disabled: (!__VLS_ctx.selectedInvoice),
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.printSelectedInvoice) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'print' }) },
    disabled: (!__VLS_ctx.selectedInvoice),
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "mb-4 flex flex-wrap items-end gap-3" },
});
/** @type {__VLS_StyleScopedClasses['mb-4']} */ ;
/** @type {__VLS_StyleScopedClasses['flex']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-wrap']} */ ;
/** @type {__VLS_StyleScopedClasses['items-end']} */ ;
/** @type {__VLS_StyleScopedClasses['gap-3']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
    for: "invoiceDate",
    ...{ class: "block text-sm font-medium text-gray-700" },
});
/** @type {__VLS_StyleScopedClasses['block']} */ ;
/** @type {__VLS_StyleScopedClasses['text-sm']} */ ;
/** @type {__VLS_StyleScopedClasses['font-medium']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gray-700']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.input)({
    id: "invoiceDate",
    type: "date",
    ...{ class: "mt-1 rounded border border-gray-300 px-3 py-2" },
});
(__VLS_ctx.selectedDate);
/** @type {__VLS_StyleScopedClasses['mt-1']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded']} */ ;
/** @type {__VLS_StyleScopedClasses['border']} */ ;
/** @type {__VLS_StyleScopedClasses['border-gray-300']} */ ;
/** @type {__VLS_StyleScopedClasses['px-3']} */ ;
/** @type {__VLS_StyleScopedClasses['py-2']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.searchByDate) },
    ...{ class: "rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700" },
});
/** @type {__VLS_StyleScopedClasses['rounded']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-blue-600']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['py-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-white']} */ ;
/** @type {__VLS_StyleScopedClasses['hover:bg-blue-700']} */ ;
let __VLS_5;
/** @ts-ignore @type { | typeof __VLS_components.DataTable | typeof __VLS_components.DataTable} */
DataTable;
// @ts-ignore
const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new __VLS_5({
    value: (__VLS_ctx.invoices),
    selection: (__VLS_ctx.selectedInvoice),
    selectionMode: "single",
    rowClass: (__VLS_ctx.rowClass),
    loading: (__VLS_ctx.loading),
    tableStyle: "min-width: 50rem",
}));
const __VLS_7 = __VLS_6({
    value: (__VLS_ctx.invoices),
    selection: (__VLS_ctx.selectedInvoice),
    selectionMode: "single",
    rowClass: (__VLS_ctx.rowClass),
    loading: (__VLS_ctx.loading),
    tableStyle: "min-width: 50rem",
}, ...__VLS_functionalComponentArgsRest(__VLS_6));
const { default: __VLS_10 } = __VLS_8.slots;
let __VLS_11;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new __VLS_11({
    field: "id",
    header: "ID",
}));
const __VLS_13 = __VLS_12({
    field: "id",
    header: "ID",
}, ...__VLS_functionalComponentArgsRest(__VLS_12));
let __VLS_16;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new __VLS_16({
    field: "appointmentId",
    header: "Appointment ID",
}));
const __VLS_18 = __VLS_17({
    field: "appointmentId",
    header: "Appointment ID",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
let __VLS_21;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new __VLS_21({
    field: "invoiceDate",
    header: "Invoice Date",
}));
const __VLS_23 = __VLS_22({
    field: "invoiceDate",
    header: "Invoice Date",
}, ...__VLS_functionalComponentArgsRest(__VLS_22));
let __VLS_26;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new __VLS_26({
    field: "patientName",
    header: "Patient",
}));
const __VLS_28 = __VLS_27({
    field: "patientName",
    header: "Patient",
}, ...__VLS_functionalComponentArgsRest(__VLS_27));
let __VLS_31;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new __VLS_31({
    field: "doctorName",
    header: "Doctor",
}));
const __VLS_33 = __VLS_32({
    field: "doctorName",
    header: "Doctor",
}, ...__VLS_functionalComponentArgsRest(__VLS_32));
let __VLS_36;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent1(__VLS_36, new __VLS_36({
    field: "total",
    header: "Total",
}));
const __VLS_38 = __VLS_37({
    field: "total",
    header: "Total",
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
let __VLS_41;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_42 = __VLS_asFunctionalComponent1(__VLS_41, new __VLS_41({
    field: "status",
    header: "Status",
}));
const __VLS_43 = __VLS_42({
    field: "status",
    header: "Status",
}, ...__VLS_functionalComponentArgsRest(__VLS_42));
let __VLS_46;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new __VLS_46({
    field: "paymentMethod",
    header: "Payment Method",
}));
const __VLS_48 = __VLS_47({
    field: "paymentMethod",
    header: "Payment Method",
}, ...__VLS_functionalComponentArgsRest(__VLS_47));
// @ts-ignore
[submitForm, activeButton, activeButton, activeButton, activeButton, activeButton, openAddForm, deleteSelectedInvoice, selectedInvoice, selectedInvoice, selectedInvoice, selectedInvoice, openUpdateForm, printSelectedInvoice, selectedDate, searchByDate, invoices, rowClass, loading,];
var __VLS_8;
if (__VLS_ctx.isFormVisible) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onClick: (__VLS_ctx.closeForm) },
        ...{ class: "form-overlay" },
    });
    /** @type {__VLS_StyleScopedClasses['form-overlay']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "form-card" },
        role: "dialog",
        'aria-modal': "true",
        'aria-label': "Invoice form",
    });
    /** @type {__VLS_StyleScopedClasses['form-card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.closeForm) },
        ...{ class: "close-button" },
        type: "button",
        'aria-label': "Close form",
    });
    /** @type {__VLS_StyleScopedClasses['close-button']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "form-title" },
    });
    /** @type {__VLS_StyleScopedClasses['form-title']} */ ;
    (__VLS_ctx.formAction === 'update' ? 'Update' : 'Add');
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "form-grid" },
    });
    /** @type {__VLS_StyleScopedClasses['form-grid']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
        type: "date",
        required: true,
    });
    (__VLS_ctx.formData.invoiceDate);
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
        type: "number",
    });
    (__VLS_ctx.formData.appointmentId);
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
        type: "number",
        step: "0.01",
    });
    (__VLS_ctx.formData.total);
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
        ...{ class: "field field-wide" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    /** @type {__VLS_StyleScopedClasses['field-wide']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.textarea)({
        value: (__VLS_ctx.formData.notes),
        placeholder: "Invoice notes",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.select, __VLS_intrinsics.select)({
        value: (__VLS_ctx.formData.status),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
        value: "PENDING",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
        value: "PAID",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
        value: "OVERDUE",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
        value: "CANCELED",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.select, __VLS_intrinsics.select)({
        value: (__VLS_ctx.formData.paymentMethod),
    });
    for (const [method] of __VLS_vFor((__VLS_ctx.paymentOptions))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
            key: (method),
            value: (method),
        });
        (method);
        // @ts-ignore
        [isFormVisible, closeForm, closeForm, formAction, formData, formData, formData, formData, formData, formData, paymentOptions,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "form-actions" },
    });
    /** @type {__VLS_StyleScopedClasses['form-actions']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.closeForm) },
        ...{ class: "secondary-button" },
        type: "button",
    });
    /** @type {__VLS_StyleScopedClasses['secondary-button']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.submitForm) },
        ...{ class: "primary-button" },
        type: "button",
    });
    /** @type {__VLS_StyleScopedClasses['primary-button']} */ ;
    (__VLS_ctx.formAction === 'update' ? 'Update' : 'Add');
}
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "mt-4 rounded border border-red-300 bg-red-50 p-3 text-red-700" },
    });
    /** @type {__VLS_StyleScopedClasses['mt-4']} */ ;
    /** @type {__VLS_StyleScopedClasses['rounded']} */ ;
    /** @type {__VLS_StyleScopedClasses['border']} */ ;
    /** @type {__VLS_StyleScopedClasses['border-red-300']} */ ;
    /** @type {__VLS_StyleScopedClasses['bg-red-50']} */ ;
    /** @type {__VLS_StyleScopedClasses['p-3']} */ ;
    /** @type {__VLS_StyleScopedClasses['text-red-700']} */ ;
    (__VLS_ctx.error);
}
// @ts-ignore
[submitForm, closeForm, formAction, error, error,];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
