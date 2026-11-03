import apiClient from './axios_client'

export interface appointmentPayload {
    patientName: string,
    patientFiscalCode?: string,
    doctorName: string,
    doctorSpecialization?: string,
    createdById?: number,
    description: string,
    date: string,
    startTime: string,
    endTime?: string,
    status: 'SCHEDULED' | 'COMPLETED' | 'CANCELED',
    paymentMethod?: string
}

/**
 * POST /appointments
 * 
 * Creates a new appointment in the API
 * @param payload - data containing patient name, patient fiscal code, doctor name, doctor specialization, created by id, date, start time, end time, and status of the appointment.
 * @returns The created appointment object with id, time, patient, doctor, and status.
 */
export const createAppointment = async (payload: appointmentPayload) => {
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
        })
        return data
    } catch (error) {
        console.error('Error while creating appointment:', error)
        throw error
    }
}

export const updateAppointment = async (id: number, payload: Partial<appointmentPayload>) => {
    const { data } = await apiClient.put(`/appointments/${id}`, {
        patientName: payload.patientName,
        doctorName: payload.doctorName,
        description: payload.description,
        date: payload.date,
        start_time: payload.startTime,
        end_time: payload.endTime,
        status: payload.status,
        paymentMethod: payload.paymentMethod ?? '',
    })
    return data
}

export const deleteAppointment = async (id: number) => {
    await apiClient.delete(`/appointments/${id}`)
}