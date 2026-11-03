import { describe, expect, it, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import FormLayout from '../components/layout/formLayout.vue';
import Patients from '../views/Patients.vue';
vi.mock('@/api/fetchData', () => ({
    fetchPatients: vi.fn().mockResolvedValue([]),
    fetchFiscalCodes: vi.fn().mockResolvedValue([]),
    updatePatient: vi.fn(),
    deletePatientById: vi.fn(),
    createPatient: vi.fn().mockResolvedValue({ id: 1 }),
}));
describe('Patients add form', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });
    it('opens the form on Add and closes it on Cancel', async () => {
        const wrapper = mount(Patients, {
            global: {
                stubs: {
                    AutoComplete: {
                        template: '<div><slot /></div>',
                        props: ['modelValue', 'suggestions'],
                    },
                },
            },
        });
        await nextTick();
        const addButton = wrapper.findAll('button').find((button) => button.text().includes('Add'));
        expect(addButton).toBeTruthy();
        if (addButton) {
            await addButton.trigger('click');
            await nextTick();
        }
        expect(wrapper.text()).toContain('Add Patient');
        expect(wrapper.text()).toContain('Name');
        expect(wrapper.text()).toContain('Email');
        expect(wrapper.text()).toContain('Phone Number');
        const cancelButton = wrapper.findAll('button').find((button) => button.text().includes('Cancel'));
        expect(cancelButton).toBeTruthy();
        if (cancelButton) {
            await cancelButton.trigger('click');
            await nextTick();
        }
        expect(wrapper.text()).not.toContain('Add Patient');
    });
    it('blocks submit when neither contact is provided', async () => {
        const wrapper = mount(FormLayout, {
            props: { visible: true, mode: 'patient' },
        });
        await wrapper.get('input[placeholder="Enter name"]').setValue('Patient One');
        await wrapper.get('button.primary-button').trigger('click');
        expect(wrapper.text()).toContain('Insert at least one contact information');
        expect(wrapper.emitted('submit')).toBeUndefined();
    });
    it('allows a doctor without an email when phone number is provided', async () => {
        const wrapper = mount(FormLayout, {
            props: { visible: true, mode: 'doctor' },
        });
        await wrapper.get('input[placeholder="Enter name"]').setValue('Doctor One');
        await wrapper.get('input[placeholder="Enter phone number"]').setValue('+390600000010');
        await wrapper.get('button.primary-button').trigger('click');
        expect(wrapper.emitted('submit')).toHaveLength(1);
    });
});
