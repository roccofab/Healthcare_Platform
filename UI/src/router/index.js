import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import Login from '../views/Login.vue';
import Dashboard from '../views/Dashboard.vue';
import Appointments from '../views/Appointments.vue';
import Doctors from '../views/Doctors.vue';
import Patients from '../views/Patients.vue';
import Users from '../views/Users.vue';
import Billing from '../views/Billing.vue';
import Reports from '../views/Reports.vue';
import AuthLayout from '../components/layout/authLayout.vue';
import AppLayout from '../components/layout/AppLayout.vue';
const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        // Keep the login page outside the authenticated application shell.
        {
            path: '/login',
            component: AuthLayout,
            children: [
                {
                    path: '',
                    name: 'login',
                    component: Login,
                },
            ],
        },
        // Application pages share a layout and declare whether authentication is required.
        {
            path: '/',
            component: AppLayout,
            children: [
                { path: '', redirect: '/dashboard' },
                {
                    path: 'dashboard',
                    name: 'dashboard',
                    component: Dashboard,
                    meta: { requiresAuth: true },
                },
                {
                    path: 'appointments',
                    name: 'appointments',
                    component: Appointments,
                    meta: { requiresAuth: true },
                },
                {
                    path: 'doctors',
                    name: 'doctors',
                    component: Doctors,
                    meta: { requiresAuth: true },
                },
                {
                    path: 'patients',
                    name: 'patients',
                    component: Patients,
                    meta: { requiresAuth: true },
                },
                {
                    path: 'users',
                    name: 'users',
                    component: Users,
                    meta: { requiresAuth: true },
                },
                {
                    path: 'billing',
                    name: 'billing',
                    component: Billing,
                    meta: { requiresAuth: true },
                },
                {
                    path: 'reports',
                    name: 'reports',
                    component: Reports,
                    meta: { requiresAuth: true },
                },
            ],
        },
    ],
});
router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore();
    // Restore persisted authentication state before checking route access.
    await authStore.initializeStore();
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
    const isAuthenticated = authStore.isAuthenticated;
    if (requiresAuth && !isAuthenticated) {
        // Redirect protected routes to login when no valid session is available.
        next({ name: 'login' });
    }
    else {
        next();
    }
});
export default router;
