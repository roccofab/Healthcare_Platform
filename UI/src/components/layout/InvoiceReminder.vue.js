import { RouterLink } from 'vue-router';
const __VLS_props = defineProps();
const emit = defineEmits();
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
/** @type {__VLS_StyleScopedClasses['reminder-close']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-button']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary-button']} */ ;
if (__VLS_ctx.visible) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.visible))
                    return;
                __VLS_ctx.emit('close');
                // @ts-ignore
                [visible, emit,];
            } },
        ...{ class: "reminder-overlay" },
    });
    /** @type {__VLS_StyleScopedClasses['reminder-overlay']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "reminder-card" },
        role: "dialog",
        'aria-modal': "true",
        'aria-labelledby': "invoice-reminder-title",
    });
    /** @type {__VLS_StyleScopedClasses['reminder-card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.visible))
                    return;
                __VLS_ctx.emit('close');
                // @ts-ignore
                [emit,];
            } },
        ...{ class: "reminder-close" },
        type: "button",
        'aria-label': "Close reminder",
    });
    /** @type {__VLS_StyleScopedClasses['reminder-close']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        id: "invoice-reminder-title",
        ...{ class: "reminder-title" },
    });
    /** @type {__VLS_StyleScopedClasses['reminder-title']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "reminder-message" },
    });
    /** @type {__VLS_StyleScopedClasses['reminder-message']} */ ;
    let __VLS_0;
    /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
    RouterLink;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
        ...{ 'onClick': {} },
        to: "/billing",
        ...{ class: "billing-link" },
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onClick': {} },
        to: "/billing",
        ...{ class: "billing-link" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = ({ click: {} },
        { onClick: (...[$event]) => {
                if (!(__VLS_ctx.visible))
                    return;
                __VLS_ctx.emit('close');
                // @ts-ignore
                [emit,];
            } });
    /** @type {__VLS_StyleScopedClasses['billing-link']} */ ;
    const { default: __VLS_7 } = __VLS_3.slots;
    // @ts-ignore
    [];
    var __VLS_3;
    var __VLS_4;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "reminder-actions" },
    });
    /** @type {__VLS_StyleScopedClasses['reminder-actions']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.visible))
                    return;
                __VLS_ctx.emit('close');
                // @ts-ignore
                [emit,];
            } },
        ...{ class: "secondary-button" },
        type: "button",
    });
    /** @type {__VLS_StyleScopedClasses['secondary-button']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.visible))
                    return;
                __VLS_ctx.emit('ok');
                // @ts-ignore
                [emit,];
            } },
        ...{ class: "primary-button" },
        type: "button",
    });
    /** @type {__VLS_StyleScopedClasses['primary-button']} */ ;
}
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
