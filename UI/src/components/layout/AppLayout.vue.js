import { computed } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { getStoredUserProfile, validateToken } from '../../utils/auth';
const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const navigationItems = [
    { label: 'Dashboard', icon: '🏠', routeName: 'dashboard' },
    { label: 'Appointments', icon: '📅', routeName: 'appointments' },
    { label: 'Doctors', icon: '👨‍⚕️', routeName: 'doctors' },
    { label: 'Patients', icon: '🧑', routeName: 'patients' },
    { label: 'Users', icon: '👥', routeName: 'users' },
    { label: 'Billing', icon: '💳', routeName: 'billing' },
    { label: 'Reports', icon: '📈', routeName: 'reports' },
];
// Use the persisted profile if the store has not been initialized yet.
const currentUserProfile = computed(() => {
    return authStore.user ?? getStoredUserProfile() ?? null;
});
const currentUserName = computed(() => {
    const profile = currentUserProfile.value;
    return profile?.name?.trim() || profile?.email?.split('@')[0] || 'Unknown user';
});
const currentUserRole = computed(() => {
    const profile = currentUserProfile.value;
    const roleFromProfile = profile?.role?.trim().toUpperCase();
    if (roleFromProfile) {
        return roleFromProfile;
    }
    // Fall back to the token role when the profile does not provide one.
    const tokenPayload = validateToken();
    return tokenPayload?.role?.trim().toUpperCase() || 'ADMINISTRATOR';
});
// Show at most the initials of the first two words in the avatar.
const initials = computed(() => {
    return currentUserName.value
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'JD';
});
const isActiveRoute = (routeName) => route.name === routeName;
const navigateTo = (routeName) => {
    router.push({ name: routeName });
};
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['app-sidebar__item']} */ ;
/** @type {__VLS_StyleScopedClasses['app-shell']} */ ;
/** @type {__VLS_StyleScopedClasses['app-sidebar']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-shell" },
});
/** @type {__VLS_StyleScopedClasses['app-shell']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.aside, __VLS_intrinsics.aside)({
    ...{ class: "app-sidebar" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-sidebar__brand" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__brand']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-sidebar__brand-badge" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__brand-badge']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-sidebar__brand-title" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__brand-title']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-sidebar__brand-subtitle" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__brand-subtitle']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.nav, __VLS_intrinsics.nav)({
    ...{ class: "app-sidebar__nav" },
    'aria-label': "Sidebar navigation",
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__nav']} */ ;
for (const [item] of __VLS_vFor((__VLS_ctx.navigationItems))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.navigateTo(item.routeName);
                // @ts-ignore
                [navigationItems, navigateTo,];
            } },
        key: (item.routeName),
        type: "button",
        ...{ class: "app-sidebar__item" },
        ...{ class: ({ 'app-sidebar__item--active': __VLS_ctx.isActiveRoute(item.routeName) }) },
    });
    /** @type {__VLS_StyleScopedClasses['app-sidebar__item']} */ ;
    /** @type {__VLS_StyleScopedClasses['app-sidebar__item--active']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (item.label);
    // @ts-ignore
    [isActiveRoute,];
}
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-sidebar__footer" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__footer']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-sidebar__profile" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__profile']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-sidebar__avatar" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__avatar']} */ ;
(__VLS_ctx.initials);
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-sidebar__user" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__user']} */ ;
(__VLS_ctx.currentUserName);
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "app-sidebar__role" },
});
/** @type {__VLS_StyleScopedClasses['app-sidebar__role']} */ ;
(__VLS_ctx.currentUserRole);
__VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
    ...{ class: "app-content" },
});
/** @type {__VLS_StyleScopedClasses['app-content']} */ ;
let __VLS_0;
/** @ts-ignore @type { | typeof __VLS_components.RouterView} */
RouterView;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({}));
const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
// @ts-ignore
[initials, currentUserName, currentUserRole,];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
