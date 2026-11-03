import { onMounted, ref } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import FormLayout from '@/components/layout/formLayout.vue';
import apiClient from '@/api/axios_client';
import { fetchUsers } from '@/api/fetchData';
const activeButton = ref('add');
const users = ref([]);
const isFormVisible = ref(false);
const selectedUser = ref(null);
const formAction = ref('add');
const formInitialData = ref(null);
// Refresh the table from the API after user changes.
const loadUsers = async () => {
    users.value = await fetchUsers();
};
// Create the user, close the form, and reload the table on success.
const addUser = async (payload) => {
    try {
        await apiClient.post('/users', {
            name: payload.name,
            email: payload.email,
            phoneNumber: payload.phoneNumber,
            password: 'Password123!',
            role: payload.role || 'EMPLOYEE',
            specialization: payload.specialization || 'Employee Administrative',
        });
        isFormVisible.value = false;
        await loadUsers();
        alert('User added successfully');
    }
    catch (error) {
        console.error('Error while creating user:', error);
        alert(`Failed to add user: ${error.userMessage ?? 'Unexpected server error'}`);
    }
};
const openAddForm = () => {
    activeButton.value = 'add';
    formAction.value = 'add';
    selectedUser.value = null;
    formInitialData.value = null;
    isFormVisible.value = true;
};
const deleteUserById = async (id) => {
    if (!confirm('Confirm to Delete User?'))
        return;
    try {
        await apiClient.delete(`/users/${id}`);
        selectedUser.value = null;
        await loadUsers();
        alert('User deleted successfully');
    }
    catch (error) {
        console.error('Error while deleting user:', error);
        alert(`Failed to delete user: ${error.userMessage ?? 'Unexpected server error'}`);
    }
};
const deleteSelectedUser = () => {
    if (!selectedUser.value)
        return;
    deleteUserById(selectedUser.value.id);
};
const updateUser = async (payload) => {
    if (!selectedUser.value)
        return;
    try {
        await apiClient.put(`/users/${selectedUser.value.id}`, {
            name: payload.name,
            email: payload.email,
            phoneNumber: payload.phoneNumber,
            role: payload.role,
            specialization: payload.specialization,
        });
        closeForm();
        await loadUsers();
        alert('User updated successfully');
    }
    catch (error) {
        console.error('Error while updating user:', error);
        alert(`Failed to update user: ${error.userMessage ?? 'Unexpected server error'}`);
    }
};
const submitUser = async (payload) => {
    if (formAction.value === 'update') {
        await updateUser(payload);
    }
    else {
        await addUser(payload);
    }
};
const openUpdateForm = (user) => {
    selectedUser.value = user;
    formAction.value = 'update';
    formInitialData.value = {
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        specialization: user.specialization,
    };
    isFormVisible.value = true;
};
const updateSelectedUser = () => {
    if (!selectedUser.value)
        return;
    activeButton.value = 'update';
    openUpdateForm(selectedUser.value);
};
const closeForm = () => {
    isFormVisible.value = false;
    formInitialData.value = null;
};
onMounted(() => {
    loadUsers();
});
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "users-page" },
});
/** @type {__VLS_StyleScopedClasses['users-page']} */ ;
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
    ...{ onClick: (__VLS_ctx.deleteSelectedUser) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'delete' }) },
    disabled: (!__VLS_ctx.selectedUser),
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.updateSelectedUser) },
    ...{ class: "toolbar-button" },
    ...{ class: ({ active: __VLS_ctx.activeButton === 'update' }) },
    disabled: (!__VLS_ctx.selectedUser),
});
/** @type {__VLS_StyleScopedClasses['toolbar-button']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
let __VLS_0;
/** @ts-ignore @type { | typeof __VLS_components.DataTable | typeof __VLS_components.DataTable} */
DataTable;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    value: (__VLS_ctx.users),
    selection: (__VLS_ctx.selectedUser),
    selectionMode: "single",
    rowClass: ((row) => ({ 'selected-user-row': row.id === __VLS_ctx.selectedUser?.id })),
    tableStyle: "min-width: 50rem",
}));
const __VLS_2 = __VLS_1({
    value: (__VLS_ctx.users),
    selection: (__VLS_ctx.selectedUser),
    selectionMode: "single",
    rowClass: ((row) => ({ 'selected-user-row': row.id === __VLS_ctx.selectedUser?.id })),
    tableStyle: "min-width: 50rem",
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
const { default: __VLS_5 } = __VLS_3.slots;
let __VLS_6;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new __VLS_6({
    field: "id",
    header: "ID",
}));
const __VLS_8 = __VLS_7({
    field: "id",
    header: "ID",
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
    field: "email",
    header: "Email",
}));
const __VLS_18 = __VLS_17({
    field: "email",
    header: "Email",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
let __VLS_21;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new __VLS_21({
    field: "role",
    header: "Role",
}));
const __VLS_23 = __VLS_22({
    field: "role",
    header: "Role",
}, ...__VLS_functionalComponentArgsRest(__VLS_22));
let __VLS_26;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new __VLS_26({
    field: "specialization",
    header: "Specialization",
}));
const __VLS_28 = __VLS_27({
    field: "specialization",
    header: "Specialization",
}, ...__VLS_functionalComponentArgsRest(__VLS_27));
let __VLS_31;
/** @ts-ignore @type { | typeof __VLS_components.Column} */
Column;
// @ts-ignore
const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new __VLS_31({
    field: "phoneNumber",
    header: "Phone Number",
}));
const __VLS_33 = __VLS_32({
    field: "phoneNumber",
    header: "Phone Number",
}, ...__VLS_functionalComponentArgsRest(__VLS_32));
// @ts-ignore
[activeButton, activeButton, activeButton, activeButton, openAddForm, deleteSelectedUser, selectedUser, selectedUser, selectedUser, selectedUser, updateSelectedUser, users,];
var __VLS_3;
const __VLS_36 = FormLayout;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent1(__VLS_36, new __VLS_36({
    ...{ 'onClose': {} },
    ...{ 'onSubmit': {} },
    visible: (__VLS_ctx.isFormVisible),
    mode: "user",
    action: (__VLS_ctx.formAction),
    initialData: (__VLS_ctx.formInitialData),
}));
const __VLS_38 = __VLS_37({
    ...{ 'onClose': {} },
    ...{ 'onSubmit': {} },
    visible: (__VLS_ctx.isFormVisible),
    mode: "user",
    action: (__VLS_ctx.formAction),
    initialData: (__VLS_ctx.formInitialData),
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
let __VLS_41;
const __VLS_42 = ({ close: {} },
    { onClose: (__VLS_ctx.closeForm) });
const __VLS_43 = ({ submit: {} },
    { onSubmit: (__VLS_ctx.submitUser) });
var __VLS_39;
var __VLS_40;
// @ts-ignore
[isFormVisible, formAction, formInitialData, closeForm, submitUser,];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
