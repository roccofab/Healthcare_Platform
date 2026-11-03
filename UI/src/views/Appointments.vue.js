import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Toast from 'primevue/toast';
import { useToast } from 'primevue/usetoast';
import { fetchAppByDate } from '../api/fetchData';
import FormLayout from '@/components/layout/formLayout.vue';
import InvoiceReminder from '@/components/layout/InvoiceReminder.vue';
import { createAppointment, deleteAppointment, updateAppointment } from '@/api/post_appointments';
import { getUserIdFromToken } from '@/utils/auth';
const toast = useToast();
const router = useRouter();
const invoicePaymentMethods = new Set(['CASH', 'CREDIT_CARD', 'BANK_TRANSFER', 'OTHER', 'CHECK']);
// Build a local YYYY-MM-DD value without shifting the date to UTC.
const getLocalDate = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    return new Date(today.getTime() - offset * 60 * 1000).toISOString().slice(0, 10);
};
const appointments = ref([]);
const selectedDate = ref(getLocalDate());
const activeButton = ref(null);
const loading = ref(false);
const error = ref(null);
const selectedAppointment = ref(null);
const isFormVisible = ref(false);
const isInvoiceReminderVisible = ref(false);
const formAction = ref('add');
const formInitialData = ref(null);
const rowClass = (row) => ({ 'selected-appointment-row': row.id === selectedAppointment.value?.id });
const shouldRemindToAddInvoice = (status, paymentMethod) => {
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
const openUpdateForm = (appointment) => {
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
    if (!selectedAppointment.value)
        return;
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
const submitAppointment = async (payload) => {
    try {
        const appointmentPayload = {
            patientName: payload.patientName,
            doctorName: payload.doctorName,
            description: payload.description,
            date: payload.date,
            startTime: payload.startTime,
            status: payload.status,
            paymentMethod: payload.paymentMethod || '',
            createdById: getUserIdFromToken() ?? undefined,
        };
        let showInvoiceReminder = false;
        if (formAction.value === 'update' && selectedAppointment.value) {
            await updateAppointment(selectedAppointment.value.id, appointmentPayload);
        }
        else {
            await createAppointment(appointmentPayload);
            showInvoiceReminder = shouldRemindToAddInvoice(appointmentPayload.status, appointmentPayload.paymentMethod);
        }
        closeForm();
        await loadAppointments(selectedDate.value);
        isInvoiceReminderVisible.value = showInvoiceReminder;
    }
    catch (err) {
        error.value = 'Errore durante il salvataggio dell\'appuntamento.';
        console.error(err);
    }
};
const deleteAppointmentById = async (id) => {
    if (!confirm('Confirm to Delete Appointment?'))
        return;
    try {
        await deleteAppointment(id);
        selectedAppointment.value = null;
        await loadAppointments(selectedDate.value);
    }
    catch (err) {
        error.value = 'Error occured while deleting appointment';
        console.error(err);
    }
};
const deleteSelectedAppointment = async () => {
    if (selectedAppointment.value)
        await deleteAppointmentById(selectedAppointment.value.id);
};
// Load one day's appointments and derive the payment display from each status.
const loadAppointments = async (date) => {
    loading.value = true;
    error.value = null;
    try {
        const data = await fetchAppByDate(date);
        appointments.value = data.map((apt) => {
            const status = (apt.status ?? '').toUpperCase();
            const paymentMethod = (apt.paymentMethod ?? null) || null;
            const paid = status === 'SCHEDULED' || status === 'CANCELED' ? null : paymentMethod;
            return {
                ...apt,
                paymentMethod,
                paid,
            };
        });
    }
    catch (err) {
        error.value = 'Error occured while loading appointments.';
        console.error(err);
    }
    finally {
        loading.value = false;
    }
};
const searchByDate = async () => {
    await loadAppointments(selectedDate.value);
};
onMounted(async () => {
    await loadAppointments(getLocalDate());
});
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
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
    ...{ class: "appointments-page" },
});
/** @type {__VLS_StyleScopedClasses['appointments-page']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "toolbar" },
});
/** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.activeButton = 'save';
            // @ts-ignore
            [activeButton,];
        } },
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
    ...{ onClick: (__VLS_ctx.deleteSelectedAppointment) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'delete' }) },
    disabled: (!__VLS_ctx.selectedAppointment),
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.updateSelectedAppointment) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'update' }) },
    disabled: (!__VLS_ctx.selectedAppointment),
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
    for: "appointmentDate",
    ...{ class: "block text-sm font-medium text-gray-700" },
});
/** @type {__VLS_StyleScopedClasses['block']} */ ;
/** @type {__VLS_StyleScopedClasses['text-sm']} */ ;
/** @type {__VLS_StyleScopedClasses['font-medium']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gray-700']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.input)({
    id: "appointmentDate",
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
    value: (__VLS_ctx.appointments),
    selection: (__VLS_ctx.selectedAppointment),
    selectionMode: "single",
    rowClass: (__VLS_ctx.rowClass),
    loading: (__VLS_ctx.loading),
    tableStyle: "min-width: 50rem",
}));
const __VLS_7 = __VLS_6({
    value: (__VLS_ctx.appointments),
    selection: (__VLS_ctx.selectedAppointment),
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
    field: "date",
    header: "Date",
}));
const __VLS_18 = __VLS_17({
    field: "date",
    header: "Date",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
let __VLS_21;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new __VLS_21({
    field: "time",
    header: "Time",
}));
const __VLS_23 = __VLS_22({
    field: "time",
    header: "Time",
}, ...__VLS_functionalComponentArgsRest(__VLS_22));
let __VLS_26;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new __VLS_26({
    field: "patient",
    header: "Patient",
}));
const __VLS_28 = __VLS_27({
    field: "patient",
    header: "Patient",
}, ...__VLS_functionalComponentArgsRest(__VLS_27));
let __VLS_31;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new __VLS_31({
    field: "doctor",
    header: "Doctor",
}));
const __VLS_33 = __VLS_32({
    field: "doctor",
    header: "Doctor",
}, ...__VLS_functionalComponentArgsRest(__VLS_32));
let __VLS_36;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent1(__VLS_36, new __VLS_36({
    field: "status",
    header: "Status",
}));
const __VLS_38 = __VLS_37({
    field: "status",
    header: "Status",
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
let __VLS_41;
/** @ts-ignore @type { | typeof __VLS_components.Column | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_42 = __VLS_asFunctionalComponent1(__VLS_41, new __VLS_41({
    field: "paid",
    header: "PAID",
}));
const __VLS_43 = __VLS_42({
    field: "paid",
    header: "PAID",
}, ...__VLS_functionalComponentArgsRest(__VLS_42));
const { default: __VLS_46 } = __VLS_44.slots;
{
    const { body: __VLS_47 } = __VLS_44.slots;
    const [slotProps] = __VLS_vSlot(__VLS_47);
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (slotProps.data.paid || '');
    // @ts-ignore
    [activeButton, activeButton, activeButton, activeButton, openAddForm, deleteSelectedAppointment, selectedAppointment, selectedAppointment, selectedAppointment, updateSelectedAppointment, selectedDate, searchByDate, appointments, rowClass, loading,];
}
// @ts-ignore
[];
var __VLS_44;
let __VLS_48;
/** @ts-ignore @type { | typeof __VLS_components.Column | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_49 = __VLS_asFunctionalComponent1(__VLS_48, new __VLS_48({
    field: "paymentMethod",
    header: "Payment Method",
}));
const __VLS_50 = __VLS_49({
    field: "paymentMethod",
    header: "Payment Method",
}, ...__VLS_functionalComponentArgsRest(__VLS_49));
const { default: __VLS_53 } = __VLS_51.slots;
{
    const { body: __VLS_54 } = __VLS_51.slots;
    const [slotProps] = __VLS_vSlot(__VLS_54);
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (slotProps.data.paymentMethod || '');
    // @ts-ignore
    [];
}
// @ts-ignore
[];
var __VLS_51;
// @ts-ignore
[];
var __VLS_8;
const __VLS_55 = FormLayout;
// @ts-ignore
const __VLS_56 = __VLS_asFunctionalComponent1(__VLS_55, new __VLS_55({
    ...{ 'onClose': {} },
    ...{ 'onSubmit': {} },
    visible: (__VLS_ctx.isFormVisible),
    mode: "appointment",
    action: (__VLS_ctx.formAction),
    initialData: (__VLS_ctx.formInitialData),
}));
const __VLS_57 = __VLS_56({
    ...{ 'onClose': {} },
    ...{ 'onSubmit': {} },
    visible: (__VLS_ctx.isFormVisible),
    mode: "appointment",
    action: (__VLS_ctx.formAction),
    initialData: (__VLS_ctx.formInitialData),
}, ...__VLS_functionalComponentArgsRest(__VLS_56));
let __VLS_60;
const __VLS_61 = ({ close: {} },
    { onClose: (__VLS_ctx.closeForm) });
const __VLS_62 = ({ submit: {} },
    { onSubmit: (__VLS_ctx.submitAppointment) });
var __VLS_58;
var __VLS_59;
const __VLS_63 = InvoiceReminder;
// @ts-ignore
const __VLS_64 = __VLS_asFunctionalComponent1(__VLS_63, new __VLS_63({
    ...{ 'onOk': {} },
    ...{ 'onClose': {} },
    visible: (__VLS_ctx.isInvoiceReminderVisible),
}));
const __VLS_65 = __VLS_64({
    ...{ 'onOk': {} },
    ...{ 'onClose': {} },
    visible: (__VLS_ctx.isInvoiceReminderVisible),
}, ...__VLS_functionalComponentArgsRest(__VLS_64));
let __VLS_68;
const __VLS_69 = ({ ok: {} },
    { onOk: (__VLS_ctx.goToBilling) });
const __VLS_70 = ({ close: {} },
    { onClose: (__VLS_ctx.closeInvoiceReminder) });
var __VLS_66;
var __VLS_67;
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
[isFormVisible, formAction, formInitialData, closeForm, submitAppointment, isInvoiceReminderVisible, goToBilling, closeInvoiceReminder, error, error,];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
