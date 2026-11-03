import apiClient from './axios_client';
/**
 * POST /appointments
 *
 * Creates a new appointment in the API
 * @param payload - data containing patient name, patient fiscal code, doctor name, doctor specialization, created by id, date, start time, end time, and status of the appointment.
 * @returns The created appointment object with id, time, patient, doctor, and status.
 */
export const createAppointment = async (payload) => {
    try {
        const { data } = await apiClient.post('/appointments', {
            patientName: payload.patientName,
            doctorName: payload.doctorName,
            description: payload.description,
            date: payload.date,
            start_time: payload.startTime,
            end_time: payload.endTime,
            status: payload.status,
            paymentMethod: payload.paymentMethod ?? '',
        });
        return data;
    }
    catch (error) {
        console.error('Error while creating appointment:', error);
        throw error;
    }
};
export const updateAppointment = async (id, payload) => {
    const { data } = await apiClient.put(`/appointments/${id}`, {
        patientName: payload.patientName,
        doctorName: payload.doctorName,
        description: payload.description,
        date: payload.date,
        start_time: payload.startTime,
        end_time: payload.endTime,
        status: payload.status,
        paymentMethod: payload.paymentMethod ?? '',
    });
    return data;
};
export const deleteAppointment = async (id) => {
    await apiClient.delete(`/appointments/${id}`);
};
