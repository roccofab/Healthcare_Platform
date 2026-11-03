import { computed, reactive, ref, watch } from 'vue';
const props = withDefaults(defineProps(), {
    visible: false,
    mode: 'patient',
    action: 'add',
    initialData: null,
});
const emit = defineEmits();
const emptyForm = () => ({
    name: '',
    email: '',
    phoneNumber: '',
    fiscalCode: '',
    specialization: '',
    role: 'EMPLOYEE',
    paymentMethod: '',
});
const form = reactive(emptyForm());
const validationMessage = ref('');
const resetForm = () => Object.assign(form, emptyForm());
// Populate only the fields supported by the active form mode.
const populateForm = () => {
    resetForm();
    if (props.initialData && props.mode === 'user') {
        Object.assign(form, {
            name: props.initialData.name ?? '',
            email: props.initialData.email ?? '',
            phoneNumber: props.initialData.phoneNumber ?? '',
            specialization: props.initialData.specialization ?? '',
            role: props.initialData.role ?? 'EMPLOYEE',
        });
    }
    else if (props.mode === 'appointment' && props.initialData) {
        Object.assign(form, {
            date: props.initialData.date ?? '',
            startTime: props.initialData.startTime ?? '',
            patientName: props.initialData.patientName ?? '',
            doctorName: props.initialData.doctorName ?? '',
            description: props.initialData.description ?? '',
            status: props.initialData.status ?? 'SCHEDULED',
            paymentMethod: props.initialData.paymentMethod ?? '',
        });
    }
};
// Keep the local form state in sync with dialog visibility and edited data.
watch(() => props.visible, (isVisible) => {
    if (isVisible)
        populateForm();
    else
        resetForm();
});
watch(() => props.initialData, () => {
    if (props.visible)
        populateForm();
}, { deep: true });
const isPatientForm = computed(() => props.mode === 'patient');
const isDoctorForm = computed(() => props.mode === 'doctor');
const isUserForm = computed(() => props.mode === 'user');
const isAppointmentForm = computed(() => props.mode === 'appointment');
const closeForm = () => {
    validationMessage.value = '';
    emit('close');
};
// Normalize input before applying mode-specific validation and emitting it.
const submitForm = () => {
    validationMessage.value = '';
    const trimmedPayload = {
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
    };
    if (!isAppointmentForm.value && !trimmedPayload.name) {
        validationMessage.value = 'Name is required';
        return;
    }
    if (isPatientForm.value && !trimmedPayload.email && !trimmedPayload.phoneNumber) {
        validationMessage.value = 'Insert at least one contact information';
        return;
    }
    if (isDoctorForm.value && !trimmedPayload.phoneNumber) {
        validationMessage.value = 'Phone Number is required';
        return;
    }
    if (isUserForm.value && (!trimmedPayload.email || !trimmedPayload.phoneNumber)) {
        validationMessage.value = 'Email and Phone Number are required';
        return;
    }
    if (isAppointmentForm.value && (!trimmedPayload.date || !trimmedPayload.startTime || !trimmedPayload.patientName || !trimmedPayload.doctorName || !trimmedPayload.description)) {
        validationMessage.value = 'please fill in all required fields';
        return;
    }
    emit('submit', trimmedPayload);
};
const __VLS_defaults = {
    visible: false,
    mode: 'patient',
    action: 'add',
    initialData: null,
};
const __VLS_ctx = {
    ...{},
    ...{},
    ...{},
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
/** @type {__VLS_StyleScopedClasses['field']} */ ;
/** @type {__VLS_StyleScopedClasses['field']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-button']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary-button']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-button']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary-button']} */ ;
/** @type {__VLS_StyleScopedClasses['form-grid']} */ ;
if (__VLS_ctx.visible) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onClick: (__VLS_ctx.closeForm) },
        ...{ class: "form-overlay" },
    });
    /** @type {__VLS_StyleScopedClasses['form-overlay']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "form-card" },
        role: "dialog",
        'aria-modal': "true",
        'aria-label': "Add record form",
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
    (__VLS_ctx.isAppointmentForm ? `${props.action === 'update' ? 'Update' : 'Add'} Appointment` : __VLS_ctx.isUserForm ? `${props.action === 'update' ? 'Update' : 'Add'} User` : __VLS_ctx.isPatientForm ? 'Add Patient' : __VLS_ctx.isDoctorForm ? 'Add Doctor' : 'Add User');
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "form-grid" },
    });
    /** @type {__VLS_StyleScopedClasses['form-grid']} */ ;
    if (__VLS_ctx.isAppointmentForm) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
            ...{ class: "field" },
        });
        /** @type {__VLS_StyleScopedClasses['field']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            type: "date",
        });
        (__VLS_ctx.form.date);
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
            ...{ class: "field" },
        });
        /** @type {__VLS_StyleScopedClasses['field']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            type: "time",
        });
        (__VLS_ctx.form.startTime);
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
            ...{ class: "field" },
        });
        /** @type {__VLS_StyleScopedClasses['field']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            value: (__VLS_ctx.form.patientName),
            type: "text",
            placeholder: "Full patient name",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
            ...{ class: "field" },
        });
        /** @type {__VLS_StyleScopedClasses['field']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            value: (__VLS_ctx.form.doctorName),
            type: "text",
            placeholder: "Full doctor name",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
            ...{ class: "field field-wide" },
        });
        /** @type {__VLS_StyleScopedClasses['field']} */ ;
        /** @type {__VLS_StyleScopedClasses['field-wide']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.textarea)({
            value: (__VLS_ctx.form.description),
            placeholder: "Appointment description",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
            ...{ class: "field" },
        });
        /** @type {__VLS_StyleScopedClasses['field']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.select, __VLS_intrinsics.select)({
            value: (__VLS_ctx.form.status),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
            value: "SCHEDULED",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
            value: "COMPLETED",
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
            value: (__VLS_ctx.form.paymentMethod),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
            value: "",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
            value: "CASH",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
            value: "CREDIT_CARD",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
            value: "BANK_TRANSFER",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
            value: "CHECK",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
            value: "OTHER",
        });
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
            ...{ class: "field" },
        });
        /** @type {__VLS_StyleScopedClasses['field']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            value: (__VLS_ctx.form.name),
            type: "text",
            placeholder: "Enter name",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
            ...{ class: "field" },
        });
        /** @type {__VLS_StyleScopedClasses['field']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            type: "email",
            placeholder: "Enter email",
            required: (__VLS_ctx.isUserForm),
        });
        (__VLS_ctx.form.email);
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
            ...{ class: "field" },
        });
        /** @type {__VLS_StyleScopedClasses['field']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            type: "tel",
            placeholder: "Enter phone number",
            required: (!__VLS_ctx.isPatientForm),
        });
        (__VLS_ctx.form.phoneNumber);
        if (__VLS_ctx.isPatientForm) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
                ...{ class: "field" },
            });
            /** @type {__VLS_StyleScopedClasses['field']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
                value: (__VLS_ctx.form.fiscalCode),
                type: "text",
                placeholder: "Enter fiscal code",
            });
        }
        if (__VLS_ctx.isDoctorForm || __VLS_ctx.isUserForm) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
                ...{ class: "field" },
            });
            /** @type {__VLS_StyleScopedClasses['field']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
                value: (__VLS_ctx.form.specialization),
                type: "text",
                placeholder: "Enter specialization",
            });
        }
        if (__VLS_ctx.isUserForm) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
                ...{ class: "field" },
            });
            /** @type {__VLS_StyleScopedClasses['field']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.select, __VLS_intrinsics.select)({
                value: (__VLS_ctx.form.role),
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
                value: "ADMIN",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.option, __VLS_intrinsics.option)({
                value: "EMPLOYEE",
            });
        }
    }
    if (__VLS_ctx.validationMessage) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "validation-message" },
            role: "alert",
        });
        /** @type {__VLS_StyleScopedClasses['validation-message']} */ ;
        (__VLS_ctx.validationMessage);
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
    (props.action === 'update' ? 'Update' : 'Add');
}
// @ts-ignore
[visible, closeForm, closeForm, closeForm, isAppointmentForm, isAppointmentForm, isUserForm, isUserForm, isUserForm, isUserForm, isPatientForm, isPatientForm, isPatientForm, isDoctorForm, isDoctorForm, form, form, form, form, form, form, form, form, form, form, form, form, form, validationMessage, validationMessage, submitForm,];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
    props: {},
});
export default {};
