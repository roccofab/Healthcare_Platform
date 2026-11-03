import { onMounted, ref } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import FormLayout from '@/components/layout/formLayout.vue';
import apiClient from '@/api/axios_client';
import { fetchDoctorUsers } from '@/api/fetchData';
const activeButton = ref('add');
const doctors = ref([]);
const isAddFormVisible = ref(false);
const selectedDoctor = ref(null);
// Fetch the latest doctor list after each successful create or delete operation.
const loadDoctors = async () => {
    doctors.value = await fetchDoctorUsers();
};
// The API creates or links the user account together with its doctor profile.
const addDoctor = async (payload) => {
    try {
        await apiClient.post('/doctors', {
            name: payload.name,
            email: payload.email,
            phoneNumber: payload.phoneNumber,
            password: 'Password123!',
            role: 'EMPLOYEE',
            specialization: payload.specialization || 'Doctor General',
        });
        isAddFormVisible.value = false;
        await loadDoctors();
        alert('Doctor added successfully');
    }
    catch (error) {
        console.error('Error while creating doctor:', error);
        alert(`Failed to add doctor: ${error.userMessage ?? 'Unexpected server error'}`);
    }
};
const deleteDoctorById = async (id) => {
    if (!confirm('Confirm to Delete User?'))
        return;
    try {
        await apiClient.delete(`/doctors/${id}`);
        selectedDoctor.value = null;
        await loadDoctors();
        alert('Doctor deleted successfully');
    }
    catch (error) {
        console.error('Error while deleting doctor:', error);
        alert(`Failed to delete doctor: ${error.userMessage ?? 'Unexpected server error'}`);
    }
};
const deleteSelectedDoctor = () => {
    if (!selectedDoctor.value)
        return;
    deleteDoctorById(selectedDoctor.value.id);
};
onMounted(() => {
    loadDoctors();
});
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "doctors-page" },
});
/** @type {__VLS_StyleScopedClasses['doctors-page']} */ ;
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
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.isAddFormVisible = true;
            // @ts-ignore
            [activeButton, isAddFormVisible,];
        } },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'add' }) },
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.deleteSelectedDoctor) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'delete' }) },
    disabled: (!__VLS_ctx.selectedDoctor),
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
let __VLS_0;
/** @ts-ignore @type { | typeof __VLS_components.DataTable | typeof __VLS_components.DataTable} */
DataTable;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    value: (__VLS_ctx.doctors),
    selection: (__VLS_ctx.selectedDoctor),
    selectionMode: "single",
    rowClass: ((row) => ({ 'selected-doctor-row': row.id === __VLS_ctx.selectedDoctor?.id })),
    tableStyle: "min-width: 50rem",
}));
const __VLS_2 = __VLS_1({
    value: (__VLS_ctx.doctors),
    selection: (__VLS_ctx.selectedDoctor),
    selectionMode: "single",
    rowClass: ((row) => ({ 'selected-doctor-row': row.id === __VLS_ctx.selectedDoctor?.id })),
    tableStyle: "min-width: 50rem",
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
const { default: __VLS_5 } = __VLS_3.slots;
let __VLS_6;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new __VLS_6({
    field: "userId",
    header: "User ID",
}));
const __VLS_8 = __VLS_7({
    field: "userId",
    header: "User ID",
}, ...__VLS_functionalComponentArgsRest(__VLS_7));
let __VLS_11;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new __VLS_11({
    field: "name",
    header: "Name",
}));
const __VLS_13 = __VLS_12({
    field: "name",
    header: "Name",
}, ...__VLS_functionalComponentArgsRest(__VLS_12));
let __VLS_16;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new __VLS_16({
    field: "specialization",
    header: "Specialization",
}));
const __VLS_18 = __VLS_17({
    field: "specialization",
    header: "Specialization",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
let __VLS_21;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new __VLS_21({
    field: "email",
    header: "Email",
}));
const __VLS_23 = __VLS_22({
    field: "email",
    header: "Email",
}, ...__VLS_functionalComponentArgsRest(__VLS_22));
let __VLS_26;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new __VLS_26({
    field: "phoneNumber",
    header: "Phone Number",
}));
const __VLS_28 = __VLS_27({
    field: "phoneNumber",
    header: "Phone Number",
}, ...__VLS_functionalComponentArgsRest(__VLS_27));
// @ts-ignore
[activeButton, activeButton, deleteSelectedDoctor, selectedDoctor, selectedDoctor, selectedDoctor, doctors,];
var __VLS_3;
const __VLS_31 = FormLayout;
// @ts-ignore
const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new __VLS_31({
    ...{ 'onClose': {} },
    ...{ 'onSubmit': {} },
    visible: (__VLS_ctx.isAddFormVisible),
    mode: "doctor",
}));
const __VLS_33 = __VLS_32({
    ...{ 'onClose': {} },
    ...{ 'onSubmit': {} },
    visible: (__VLS_ctx.isAddFormVisible),
    mode: "doctor",
}, ...__VLS_functionalComponentArgsRest(__VLS_32));
let __VLS_36;
const __VLS_37 = ({ close: {} },
    { onClose: (...[$event]) => {
            __VLS_ctx.isAddFormVisible = false;
            // @ts-ignore
            [isAddFormVisible, isAddFormVisible,];
        } });
const __VLS_38 = ({ submit: {} },
    { onSubmit: (__VLS_ctx.addDoctor) });
var __VLS_34;
var __VLS_35;
// @ts-ignore
[addDoctor,];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
