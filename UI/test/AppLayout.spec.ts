
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AppLayout from '../src/components/layout/AppLayout.vue'

const mockPush = vi.fn()

const mockRoute = {
    name: 'dashboard',
}

const mockAuthStore = {
    user: null as any,
}

const mockGetStoredUserProfile = vi.fn()
const mockValidateToken = vi.fn()

vi.mock('vue-router', () => ({
    RouterView: {
        template: '<div data-testid="router-view"></div>',
    },

    useRoute: () => mockRoute,

    useRouter: () => ({
        push: mockPush,
    }),
}))

vi.mock('../src/stores/auth', () => ({
    useAuthStore: () => mockAuthStore,
}))

vi.mock('../src/utils/auth', () => ({
    getStoredUserProfile: () => mockGetStoredUserProfile(),
    validateToken: () => mockValidateToken(),
}))

describe('AppLayout', () => {
    beforeEach(() => {
        vi.clearAllMocks()

        mockRoute.name = 'dashboard'

        mockAuthStore.user = null

        mockGetStoredUserProfile.mockReturnValue(null)

        mockValidateToken.mockReturnValue(null)
    })

    const mountComponent = () => {
        return mount(AppLayout)
    }

    describe('Rendering', () => {
        it('renders the application brand', () => {
            const wrapper = mountComponent()

            expect(wrapper.text()).toContain('HC Healthcare')
            expect(wrapper.text()).toContain('Hospital Management')
            expect(wrapper.text()).toContain('HC')
        })

        it('renders all navigation items', () => {
            const wrapper = mountComponent()

            const buttons = wrapper.findAll('.app-sidebar__item')

            expect(buttons).toHaveLength(7)

            expect(wrapper.text()).toContain('Dashboard')
            expect(wrapper.text()).toContain('Appointments')
            expect(wrapper.text()).toContain('Doctors')
            expect(wrapper.text()).toContain('Patients')
            expect(wrapper.text()).toContain('Users')
            expect(wrapper.text()).toContain('Billing')
            expect(wrapper.text()).toContain('Reports')
        })

        it('renders the sidebar navigation', () => {
            const wrapper = mountComponent()

            const navigation = wrapper.find('nav')

            expect(navigation.exists()).toBe(true)
            expect(navigation.attributes('aria-label')).toBe(
                'Sidebar navigation',
            )
        })

        it('renders the RouterView', () => {
            const wrapper = mountComponent()

            expect(wrapper.find('[data-testid="router-view"]').exists()).toBe(true)
        })
    })

    describe('Navigation', () => {
        it('marks Dashboard as active', () => {
            mockRoute.name = 'dashboard'

            const wrapper = mountComponent()

            const dashboard = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Dashboard'))

            expect(dashboard?.classes()).toContain(
                'app-sidebar__item--active',
            )
        })

        it('marks Doctors as active', () => {
            mockRoute.name = 'doctors'

            const wrapper = mountComponent()

            const doctors = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Doctors'))

            expect(doctors?.classes()).toContain(
                'app-sidebar__item--active',
            )
        })

        it('does not mark unrelated routes as active', () => {
            mockRoute.name = 'patients'

            const wrapper = mountComponent()

            const dashboard = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Dashboard'))

            const patients = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Patients'))

            expect(dashboard?.classes()).not.toContain(
                'app-sidebar__item--active',
            )

            expect(patients?.classes()).toContain(
                'app-sidebar__item--active',
            )
        })

        it('navigates to Dashboard when clicked', async () => {
            const wrapper = mountComponent()

            const dashboard = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Dashboard'))

            await dashboard?.trigger('click')

            expect(mockPush).toHaveBeenCalledWith({
                name: 'dashboard',
            })
        })

        it('navigates to Appointments when clicked', async () => {
            const wrapper = mountComponent()

            const appointments = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Appointments'))

            await appointments?.trigger('click')

            expect(mockPush).toHaveBeenCalledWith({
                name: 'appointments',
            })
        })

        it('navigates to Doctors when clicked', async () => {
            const wrapper = mountComponent()

            const doctors = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Doctors'))

            await doctors?.trigger('click')

            expect(mockPush).toHaveBeenCalledWith({
                name: 'doctors',
            })
        })

        it('navigates to Patients when clicked', async () => {
            const wrapper = mountComponent()

            const patients = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Patients'))

            await patients?.trigger('click')

            expect(mockPush).toHaveBeenCalledWith({
                name: 'patients',
            })
        })

        it('navigates to Users when clicked', async () => {
            const wrapper = mountComponent()

            const users = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Users'))

            await users?.trigger('click')

            expect(mockPush).toHaveBeenCalledWith({
                name: 'users',
            })
        })

        it('navigates to Billing when clicked', async () => {
            const wrapper = mountComponent()

            const billing = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Billing'))

            await billing?.trigger('click')

            expect(mockPush).toHaveBeenCalledWith({
                name: 'billing',
            })
        })

        it('navigates to Reports when clicked', async () => {
            const wrapper = mountComponent()

            const reports = wrapper
                .findAll('.app-sidebar__item')
                .find((button) => button.text().includes('Reports'))

            await reports?.trigger('click')

            expect(mockPush).toHaveBeenCalledWith({
                name: 'reports',
            })
        })
    })

    describe('User profile', () => {
        it('displays the authenticated user name', () => {
            mockAuthStore.user = {
                name: 'John Doe',
                email: 'john@example.com',
                role: 'ADMIN',
            }

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__user').text()).toBe(
                'John Doe',
            )
        })

        it('uses the email username when name is missing', () => {
            mockAuthStore.user = {
                email: 'john.doe@example.com',
                role: 'ADMIN',
            }

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__user').text()).toBe(
                'john.doe',
            )
        })

        it('uses the stored profile when auth store is empty', () => {
            mockGetStoredUserProfile.mockReturnValue({
                name: 'Jane Smith',
                email: 'jane@example.com',
                role: 'DOCTOR',
            })

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__user').text()).toBe(
                'Jane Smith',
            )
        })

        it('uses Unknown user when no profile exists', () => {
            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__user').text()).toBe(
                'Unknown user',
            )
        })
    })

    describe('User role', () => {
        it('displays the role from the authenticated user', () => {
            mockAuthStore.user = {
                name: 'John Doe',
                email: 'john@example.com',
                role: 'doctor',
            }

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__role').text()).toBe(
                'DOCTOR',
            )
        })

        it('converts the role to uppercase', () => {
            mockAuthStore.user = {
                name: 'John Doe',
                email: 'john@example.com',
                role: '  administrator  ',
            }

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__role').text()).toBe(
                'ADMINISTRATOR',
            )
        })

        it('uses the token role when profile has no role', () => {
            mockAuthStore.user = {
                name: 'John Doe',
                email: 'john@example.com',
            }

            mockValidateToken.mockReturnValue({
                role: 'doctor',
            })

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__role').text()).toBe(
                'DOCTOR',
            )
        })

        it('uses ADMINISTRATOR when no role is available', () => {
            mockAuthStore.user = {
                name: 'John Doe',
                email: 'john@example.com',
            }

            mockValidateToken.mockReturnValue(null)

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__role').text()).toBe(
                'ADMINISTRATOR',
            )
        })
    })

    describe('Initials', () => {
        it('generates initials from first and last name', () => {
            mockAuthStore.user = {
                name: 'John Doe',
                email: 'john@example.com',
                role: 'ADMIN',
            }

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__avatar').text()).toBe('JD')
        })

        it('generates initials from a single name', () => {
            mockAuthStore.user = {
                name: 'John',
                email: 'john@example.com',
                role: 'ADMIN',
            }

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__avatar').text()).toBe('J')
        })

        it('uses the first two initials for multiple words', () => {
            mockAuthStore.user = {
                name: 'John Michael Doe',
                email: 'john@example.com',
                role: 'ADMIN',
            }

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__avatar').text()).toBe('JM')
        })

        it('uses initials from the email username', () => {
            mockAuthStore.user = {
                email: 'john@example.com',
                role: 'ADMIN',
            }

            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__avatar').text()).toBe('J')
        })

        it('generates initials from the Unknown user fallback', () => {
            const wrapper = mountComponent()

            expect(wrapper.find('.app-sidebar__avatar').text()).toBe('UU')
        })
    })
})

