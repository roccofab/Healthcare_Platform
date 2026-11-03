import { ref, watch } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import FormLayout from '@/components/layout/formLayout.vue';
import apiClient from '@/api/axios_client';
import { fetchFiscalCodes, fetchPatientRawByFiscalCode, updatePatient, deletePatientById, fetchPatients, } from '@/api/fetchData';
const patients = ref([]);
const selectedFiscalCode = ref('');
const fiscalCodeSuggestions = ref([]);
const allFiscalCodes = ref([]);
const patient = ref(null);
const patientLoaded = ref(false);
const patientNotFound = ref(false);
const editingPatient = ref(null);
const isAddFormVisible = ref(false);
const loadPatients = async () => {
    patients.value = await fetchPatients();
};
const resetPatientState = () => {
    patient.value = null;
    editingPatient.value = null;
    patientLoaded.value = false;
    patientNotFound.value = false;
};
const loadFiscalCodes = async () => {
    allFiscalCodes.value = await fetchFiscalCodes();
    fiscalCodeSuggestions.value = [...allFiscalCodes.value];
};
const searchFiscalCodes = (event) => {
    const query = event.query?.toLowerCase() ?? '';
    fiscalCodeSuggestions.value = query
        ? allFiscalCodes.value.filter((fc) => fc.toLowerCase().includes(query))
        : [...allFiscalCodes.value];
};
// Resolve a patient only when the selected code belongs to the loaded suggestions.
watch(selectedFiscalCode, async (newFiscalCode) => {
    if (!newFiscalCode) {
        resetPatientState();
        return;
    }
    if (!allFiscalCodes.value.includes(newFiscalCode)) {
        patient.value = null;
        editingPatient.value = null;
        patientLoaded.value = false;
        patientNotFound.value = false;
        return;
    }
    const data = await fetchPatientRawByFiscalCode(newFiscalCode);
    if (data) {
        patient.value = data;
        editingPatient.value = { ...data };
        patientLoaded.value = true;
        patientNotFound.value = false;
    }
    else {
        resetPatientState();
        patientNotFound.value = true;
    }
});
const handleDelete = async () => {
    if (!confirm('Confirm to Delete the Patient? Yes No')) {
        return;
    }
    const patientId = patient.value?.id;
    if (!patientId)
        return;
    const success = await deletePatientById(patientId);
    if (success) {
        alert('Patient deleted successfully');
        patient.value = null;
        editingPatient.value = null;
        patientLoaded.value = false;
        selectedFiscalCode.value = '';
        await loadFiscalCodes();
        await loadPatients();
    }
    else {
        alert('Failed to delete patient');
    }
};
const handleSave = async () => {
    const patientId = editingPatient.value?.id;
    if (!patientId)
        return;
    const data = editingPatient.value;
    const updated = await updatePatient(patientId, {
        name: data.name,
        fiscalCode: data.fiscalCode,
        email: data.email,
        phoneNumber: data.phoneNumber,
    });
    if (updated) {
        patient.value = updated;
        editingPatient.value = { ...updated };
        selectedFiscalCode.value = updated.fiscalCode ?? selectedFiscalCode.value;
        alert('Patient updated successfully');
        await loadFiscalCodes();
        await loadPatients();
    }
    else {
        alert('Failed to update patient');
    }
};
const getUserId = () => {
    const user = patient.value?.user;
    return user?.id ?? 'N/A';
};
// Create the linked user first, then create the patient record with its user ID.
const addPatient = async (payload) => {
    try {
        const userResponse = await apiClient.post('/users', {
            name: payload.name,
            email: payload.email,
            phoneNumber: payload.phoneNumber,
            password: 'Password123!',
            role: 'EMPLOYEE',
            specialization: 'Employee Administrative',
        });
        const newUserId = userResponse.data?.id;
        if (!newUserId) {
            throw new Error('User creation failed');
        }
        await apiClient.post('/patient', {
            name: payload.name,
            fiscalCode: payload.fiscalCode,
            email: payload.email,
            phoneNumber: payload.phoneNumber,
            userId: newUserId,
        });
        isAddFormVisible.value = false;
        await loadPatients();
        await loadFiscalCodes();
        alert('Patient added successfully');
    }
    catch (error) {
        console.error('Error while creating patient:', error);
        alert('Failed to add patient');
    }
};
loadFiscalCodes();
loadPatients();
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "patients-page" },
});
/** @type {__VLS_StyleScopedClasses['patients-page']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "toolbar" },
});
/** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.handleSave) },
    ...{ class: "toolbar-button" },
    disabled: (!__VLS_ctx.patientLoaded),
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.isAddFormVisible = true;
            // @ts-ignore
            [handleSave, patientLoaded, isAddFormVisible,];
        } },
    ...{ class: "toolbar-button" },
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.handleDelete) },
    ...{ class: "toolbar-button" },
    disabled: (!__VLS_ctx.patientLoaded),
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "flex justify-center" },
});
/** @type {__VLS_StyleScopedClasses['flex']} */ ;
/** @type {__VLS_StyleScopedClasses['justify-center']} */ ;
let __VLS_0;
/** @ts-ignore @type { | typeof __VLS_components.AutoComplete} */
AutoComplete;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    ...{ 'onComplete': {} },
    modelValue: (__VLS_ctx.selectedFiscalCode),
    suggestions: (__VLS_ctx.fiscalCodeSuggestions),
    placeholder: "Type a Fiscal Code...",
    inputClass: "w-full md:w-56",
    scrollHeight: ('14rem'),
    inputStyle: ({ width: '74rem', height: '3.5rem', margin: '1rem' }),
    forceSelection: true,
}));
const __VLS_2 = __VLS_1({
    ...{ 'onComplete': {} },
    modelValue: (__VLS_ctx.selectedFiscalCode),
    suggestions: (__VLS_ctx.fiscalCodeSuggestions),
    placeholder: "Type a Fiscal Code...",
    inputClass: "w-full md:w-56",
    scrollHeight: ('14rem'),
    inputStyle: ({ width: '74rem', height: '3.5rem', margin: '1rem' }),
    forceSelection: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
let __VLS_5;
const __VLS_6 = ({ complete: {} },
    { onComplete: (__VLS_ctx.searchFiscalCodes) });
var __VLS_3;
var __VLS_4;
if (__VLS_ctx.patientNotFound) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "text-center text-red-500 mt-4" },
    });
    /** @type {__VLS_StyleScopedClasses['text-center']} */ ;
    /** @type {__VLS_StyleScopedClasses['text-red-500']} */ ;
    /** @type {__VLS_StyleScopedClasses['mt-4']} */ ;
}
if (__VLS_ctx.patientLoaded && __VLS_ctx.editingPatient) {
    let __VLS_7;
    /** @ts-ignore @type { | typeof __VLS_components.DataTable | typeof __VLS_components.DataTable} */
    DataTable;
    // @ts-ignore
    const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new __VLS_7({
        value: ([__VLS_ctx.editingPatient]),
        tableStyle: "min-width: 50rem",
        editMode: "cell",
    }));
    const __VLS_9 = __VLS_8({
        value: ([__VLS_ctx.editingPatient]),
        tableStyle: "min-width: 50rem",
        editMode: "cell",
    }, ...__VLS_functionalComponentArgsRest(__VLS_8));
    const { default: __VLS_12 } = __VLS_10.slots;
    let __VLS_13;
    /** @ts-ignore @type { | typeof __VLS_components.Column} */
    Column;
    // @ts-ignore
    const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new __VLS_13({
        field: "id",
        header: "ID",
    }));
    const __VLS_15 = __VLS_14({
        field: "id",
        header: "ID",
    }, ...__VLS_functionalComponentArgsRest(__VLS_14));
    let __VLS_18;
    /** @ts-ignore @type { | typeof __VLS_components.Column | typeof __VLS_components.Column} */
    Column;
    // @ts-ignore
    const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new __VLS_18({
        field: "name",
        header: "Name",
    }));
    const __VLS_20 = __VLS_19({
        field: "name",
        header: "Name",
    }, ...__VLS_functionalComponentArgsRest(__VLS_19));
    const { default: __VLS_23 } = __VLS_21.slots;
    {
        const { editor: __VLS_24 } = __VLS_21.slots;
        const [{ field }] = __VLS_vSlot(__VLS_24);
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            ...{ class: "border px-2 py-1 rounded" },
        });
        (__VLS_ctx.editingPatient[field]);
        /** @type {__VLS_StyleScopedClasses['border']} */ ;
        /** @type {__VLS_StyleScopedClasses['px-2']} */ ;
        /** @type {__VLS_StyleScopedClasses['py-1']} */ ;
        /** @type {__VLS_StyleScopedClasses['rounded']} */ ;
        // @ts-ignore
        [patientLoaded, patientLoaded, handleDelete, selectedFiscalCode, fiscalCodeSuggestions, searchFiscalCodes, patientNotFound, editingPatient, editingPatient, editingPatient,];
    }
    // @ts-ignore
    [];
    var __VLS_21;
    let __VLS_25;
    /** @ts-ignore @type { | typeof __VLS_components.Column | typeof __VLS_components.Column} */
    Column;
    // @ts-ignore
    const __VLS_26 = __VLS_asFunctionalComponent1(__VLS_25, new __VLS_25({
        field: "fiscalCode",
        header: "Fiscal Code",
    }));
    const __VLS_27 = __VLS_26({
        field: "fiscalCode",
        header: "Fiscal Code",
    }, ...__VLS_functionalComponentArgsRest(__VLS_26));
    const { default: __VLS_30 } = __VLS_28.slots;
    {
        const { editor: __VLS_31 } = __VLS_28.slots;
        const [{ field }] = __VLS_vSlot(__VLS_31);
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            ...{ class: "border px-2 py-1 rounded" },
        });
        (__VLS_ctx.editingPatient[field]);
        /** @type {__VLS_StyleScopedClasses['border']} */ ;
        /** @type {__VLS_StyleScopedClasses['px-2']} */ ;
        /** @type {__VLS_StyleScopedClasses['py-1']} */ ;
        /** @type {__VLS_StyleScopedClasses['rounded']} */ ;
        // @ts-ignore
        [editingPatient,];
    }
    // @ts-ignore
    [];
    var __VLS_28;
    let __VLS_32;
    /** @ts-ignore @type { | typeof __VLS_components.Column | typeof __VLS_components.Column} */
    Column;
    // @ts-ignore
    const __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new __VLS_32({
        field: "email",
        header: "Email",
    }));
    const __VLS_34 = __VLS_33({
        field: "email",
        header: "Email",
    }, ...__VLS_functionalComponentArgsRest(__VLS_33));
    const { default: __VLS_37 } = __VLS_35.slots;
    {
        const { editor: __VLS_38 } = __VLS_35.slots;
        const [{ field }] = __VLS_vSlot(__VLS_38);
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            ...{ class: "border px-2 py-1 rounded" },
        });
        (__VLS_ctx.editingPatient[field]);
        /** @type {__VLS_StyleScopedClasses['border']} */ ;
        /** @type {__VLS_StyleScopedClasses['px-2']} */ ;
        /** @type {__VLS_StyleScopedClasses['py-1']} */ ;
        /** @type {__VLS_StyleScopedClasses['rounded']} */ ;
        // @ts-ignore
        [editingPatient,];
    }
    // @ts-ignore
    [];
    var __VLS_35;
    let __VLS_39;
    /** @ts-ignore @type { | typeof __VLS_components.Column | typeof __VLS_components.Column} */
    Column;
    // @ts-ignore
    const __VLS_40 = __VLS_asFunctionalComponent1(__VLS_39, new __VLS_39({
        field: "phoneNumber",
        header: "Phone Number",
    }));
    const __VLS_41 = __VLS_40({
        field: "phoneNumber",
        header: "Phone Number",
    }, ...__VLS_functionalComponentArgsRest(__VLS_40));
    const { default: __VLS_44 } = __VLS_42.slots;
    {
        const { editor: __VLS_45 } = __VLS_42.slots;
        const [{ field }] = __VLS_vSlot(__VLS_45);
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            ...{ class: "border px-2 py-1 rounded" },
        });
        (__VLS_ctx.editingPatient[field]);
        /** @type {__VLS_StyleScopedClasses['border']} */ ;
        /** @type {__VLS_StyleScopedClasses['px-2']} */ ;
        /** @type {__VLS_StyleScopedClasses['py-1']} */ ;
        /** @type {__VLS_StyleScopedClasses['rounded']} */ ;
        // @ts-ignore
        [editingPatient,];
    }
    // @ts-ignore
    [];
    var __VLS_42;
    let __VLS_46;
    /** @ts-ignore @type { | typeof __VLS_components.Column | typeof __VLS_components.Column} */
    Column;
    // @ts-ignore
    const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new __VLS_46({
        header: "Added by User",
    }));
    const __VLS_48 = __VLS_47({
        header: "Added by User",
    }, ...__VLS_functionalComponentArgsRest(__VLS_47));
    const { default: __VLS_51 } = __VLS_49.slots;
    {
        const { body: __VLS_52 } = __VLS_49.slots;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        (__VLS_ctx.getUserId());
        // @ts-ignore
        [getUserId,];
    }
    // @ts-ignore
    [];
    var __VLS_49;
    // @ts-ignore
    [];
    var __VLS_10;
}
const __VLS_53 = FormLayout;
// @ts-ignore
const __VLS_54 = __VLS_asFunctionalComponent1(__VLS_53, new __VLS_53({
    ...{ 'onClose': {} },
    ...{ 'onSubmit': {} },
    visible: (__VLS_ctx.isAddFormVisible),
    mode: "patient",
}));
const __VLS_55 = __VLS_54({
    ...{ 'onClose': {} },
    ...{ 'onSubmit': {} },
    visible: (__VLS_ctx.isAddFormVisible),
    mode: "patient",
}, ...__VLS_functionalComponentArgsRest(__VLS_54));
let __VLS_58;
const __VLS_59 = ({ close: {} },
    { onClose: (...[$event]) => {
            __VLS_ctx.isAddFormVisible = false;
            // @ts-ignore
            [isAddFormVisible, isAddFormVisible,];
        } });
const __VLS_60 = ({ submit: {} },
    { onSubmit: (__VLS_ctx.addPatient) });
var __VLS_56;
var __VLS_57;
// @ts-ignore
[addPatient,];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
