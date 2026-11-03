import apiClient from './axios_client';

export type AppointmentTableRow = {
    id: number
    date: string
    time: string
    patient: string
    patientFiscalCode: string
    doctor: string
    status: string
    statusClass: 'confirmed' | 'pending' | 'completed' | 'canceled'
    startTime: string
    description: string
    paid?: string | null
    paymentMethod?: string | null
}

const formatAppointmentTime = (startTime: string | null | undefined): string => {
    if (!startTime) {
        return 'N/A'
    }

    const timePart = startTime.includes('T') ? startTime.split('T')[1] : startTime
    return timePart.slice(0, 5)
}

const formatAppointmentDate = (date: string | null | undefined): string => {
    if (!date) {
        return 'N/A'
    }

    return date.slice(0, 10)
}

const mapAppointmentStatus = (
    status: string | null | undefined,
): Pick<AppointmentTableRow, 'status' | 'statusClass'> => {
    switch ((status ?? '').toUpperCase()) {
        case 'COMPLETED':
            return { status: 'Completed', statusClass: 'completed' }
        case 'CANCELED':
            return { status: 'Canceled', statusClass: 'canceled' }
        case 'SCHEDULED':
            return { status: 'Scheduled', statusClass: 'confirmed' }
        default:
            return { status: status ?? 'N/A', statusClass: 'pending' }
    }
}

const mapAppointmentRow = (appointment: Record<string, unknown>): AppointmentTableRow => {
    const patient = appointment.patient as Record<string, unknown> | undefined
    const doctor = appointment.doctor as Record<string, unknown> | undefined
    const doctorUser = doctor?.user as Record<string, unknown> | undefined
    const invoice = appointment.invoice as Record<string, unknown> | undefined
    const payments = (invoice?.payments as Array<Record<string, unknown>> | undefined) ?? []
    const directPaymentMethod = (appointment.paymentMethod as string | undefined)?.trim() ?? null
    const nestedPaymentMethod = payments.length ? (payments[0]?.method as string | undefined) ?? null : null
    const paymentMethod = directPaymentMethod ?? nestedPaymentMethod ?? null
    const statusValue = (appointment.status as string | undefined)?.toUpperCase() ?? 'SCHEDULED'
    const { status, statusClass } = mapAppointmentStatus(appointment.status as string | undefined)

    return {
        id: Number(appointment.id),
        date: formatAppointmentDate(appointment.date as string | undefined),
        time: formatAppointmentTime(appointment.start_time as string | undefined),
        patient: (patient?.name as string | undefined) ?? 'N/A',
        patientFiscalCode: (patient?.fiscalCode as string | undefined) ?? 'N/A',
        doctor: (doctorUser?.name as string | undefined) ?? 'N/A',
        status,
        statusClass,
        startTime: formatAppointmentTime(appointment.start_time as string | undefined),
        description: (appointment.description as string | undefined) ?? '',
        paid: statusValue === 'SCHEDULED' || statusValue === 'CANCELED' ? null : paymentMethod ?? null,
        paymentMethod,
    }
}

/**
 * GET /appointments
 * 
 * Fetches the list of appointments from the API 
 * and returns an array of appointment objects with id, time, patient, doctor, and status.
 * @returns  array of appointment objects with id, start_time, patient, doctor, and status.
 */
export const fetchAppointments = async (): Promise<AppointmentTableRow[]> => {
    try {
        const { data } = await apiClient.get('/appointments')
        if (!data) {
            return []
        }

        return data.map((appointment: Record<string, unknown>) => mapAppointmentRow(appointment))
    } catch (error) {
        console.error('Error while fetching appointments:', error);
        return [];
    }
}

/**
 * GET /appointments/by-patient
 * 
 *  Fetches the list of appointments by fiscal code from the API
 *  and returns an array of appointment objects with id, time, patient, doctor, and status.
 * @param fiscalCode 
 * @returns  array of appointment objects with id, time, patient, doctor, and status.
 */
export const fetchAppByFiscalCode = async (fiscalCode: string) => {
    try {
        const { data } = await apiClient.get('/appointments/by-patient', { params: { patientSearch: fiscalCode }, })
        if (!data) {
            return []
        }

        return data.map((appointment: any) => ({
            id: Number(appointment.id),
            time: appointment.start_time ?? 'N/A',
            patient: appointment.patient?.user?.name ?? appointment.patient?.name ?? 'Patient Name Unavailable',
            doctor: appointment.doctor?.user?.name ?? appointment.doctor?.name ?? 'Doctor Name Unavailable',
            status: appointment.status ?? 'N/A',
        }))
    } catch (error) {
        console.error('Error while fetching appointments by fiscal code:', error)
        return []
    }
}

/**
 * GET /appointments/by-doctor
 * 
 * Fetches the list of appointments by doctor name from the API
 * and returns an array of appointment objects with id, time, patient, doctor, and status.
 * @param doctorName 
 * @returns  array of appointment objects with id, time, patient, doctor, and status.
 */
export const fetchAppByDoctorName = async (doctorId: number | string) => {
    try {
        const { data } = await apiClient.get('/appointments/by-doctor', { params: { doctorId: Number(doctorId) }, })

        if (!data) {
            return []
        }

        return data.map((appointment: any) => ({
            id: Number(appointment.id),
            time: appointment.start_time ?? 'N/A',
            patient: appointment.patient?.user?.name ?? appointment.patient?.name ?? 'Patient Name Unavailable',
            doctor: appointment.doctor?.user?.name ?? appointment.doctor?.name ?? 'Doctor Name Unavailable',
            status: appointment.status ?? 'N/A',
        }))
    } catch (error) {
        console.error('Error while fetching appointments by doctor id:', error)
        return []
    }
}

/**
 * GET /appointments/by-date
 * 
 * Fetches the list of appointments by date from the API 
 * and returns an array of appointment objects with id, time, patient, doctor, and status.
 * @param date 
 * @returns  array of appointment objects with id, time, patient, doctor, and status.
 */
export const fetchAppByDate = async (date: string) => {
    try {
        const { data } = await apiClient.get('/appointments/by-date', { params: { date } })
        if (!data) {
            return []
        }

        return data.map((appointment: Record<string, unknown>) => mapAppointmentRow(appointment))
    } catch (error) {
        console.error('Error while fetching appointments by date:', error);
        return [];
    }
}

export type DoctorSectionRow = {
    id: number
    name: string
    specialization: string
    availability: string
    appointments: number
    status: string
}

export type DoctorUserRow = {
    id: number
    userId: number
    name: string
    specialization: string
    email: string
    phoneNumber: string
}

const mapDoctorRow = (doctor: Record<string, unknown>): DoctorSectionRow => {
    const user = doctor.user as Record<string, unknown> | undefined

    return {
        id: Number(doctor.id),
        name: (user?.name as string | undefined) ?? 'N/A',
        specialization: (doctor.specialization as string | undefined) ?? 'N/A',
        availability: 'N/A',
        appointments: Number((doctor._count as Record<string, unknown> | undefined)?.appointments) || 0,
        status: 'Active',
    }
}

const mapDoctorUserRow = (doctor: Record<string, unknown>): DoctorUserRow => ({
    id: Number(doctor.id),
    userId: Number(doctor.userId),
    name: (doctor.name as string | undefined) ?? 'N/A',
    specialization: (doctor.specialization as string | undefined) ?? 'N/A',
    email: (doctor.email as string | undefined) ?? 'N/A',
    phoneNumber: (doctor.phoneNumber as string | undefined) ?? 'N/A',
})

/**
 * GET /doctors
 *  Fetches the list of doctors from the API and returns an array of doctor objects with id and name.
 * @returns array of doctor objects with id and name.
 */
export const fetchDoctors = async (): Promise<DoctorSectionRow[]> => {
    try {
        const { data } = await apiClient.get('/doctors')
        if (!data) {
            return []
        }

        return data.map((doctor: Record<string, unknown>) => mapDoctorRow(doctor))
    } catch (error) {
        console.error('Error while fetching doctors:', error);
        return [];
    }
}

/**
 * GET /doctors
 * Fetches the list of doctors with related user details.
 * @returns array of doctor objects with userId, name, specialization, email, and phoneNumber.
 */
export const fetchDoctorUsers = async (): Promise<DoctorUserRow[]> => {
    try {
        const { data } = await apiClient.get('/doctors')
        if (!data) {
            return []
        }

        return data.map((doctor: Record<string, unknown>) => mapDoctorUserRow(doctor))
    } catch (error) {
        console.error('Error while fetching doctor user details:', error);
        return [];
    }
}

/**
 * GET /appointments/by-doctor
 *
 * Fetches appointments using a doctor id.
 * @param doctorId
 * @returns array of appointment objects.
 */
export const fetchByDoctorName = async (doctorId: number | string) => {
    try {
        const { data } = await apiClient.get('/appointments/by-doctor', { params: { doctorId: Number(doctorId) }, })
        if (!data) {
            return []
        }

        return data.map((appointment: any) => ({
            id: Number(appointment.id),
            time: appointment.start_time ?? 'N/A',
            patient: appointment.patient?.user?.name ?? appointment.patient?.name ?? 'Patient Name Unavailable',
            doctor: appointment.doctor?.user?.name ?? appointment.doctor?.name ?? 'Doctor Name Unavailable',
            status: appointment.status ?? 'N/A',
        }))
    } catch (error) {
        console.error('Error while fetching appointments by doctor id:', error)
        return []
    }
}

export type PatientSectionRow = {
    id: number
    name: string
    fiscalCode: string
    phone: string
    lastVisit: string
}

const formatDateOnly = (value: string | Date | null | undefined): string => {
    if (!value) {
        return 'N/A'
    }

    if (typeof value === 'string') {
        return value.slice(0, 10)
    }

    return value.toISOString().slice(0, 10)
}

const mapPatientRow = (patient: Record<string, unknown>): PatientSectionRow => {
    const user = patient.user as Record<string, unknown> | undefined
    const appointments = patient.appointments as Array<Record<string, unknown>> | undefined
    const latestAppointment = appointments?.[0]

    return {
        id: Number(patient.id),
        name: (patient.name as string | undefined) ?? (user?.name as string | undefined) ?? 'N/A',
        fiscalCode: (patient.fiscalCode as string | undefined) ?? 'N/A',
        phone: 'N/A',
        lastVisit: formatDateOnly(latestAppointment?.date as string | Date | undefined),
    }
}

/**
 * Fetches the list of patients from the API and returns an array of patient objects with id, name, fiscalCode, and visitsCount.
 * @returns array of patient objects with id, name, fiscalCode, and visitsCount.
 */
export const fetchPatients = async (): Promise<PatientSectionRow[]> => {
    try {
        const { data } = await apiClient.get('/patients')
        if (!data) {
            return []
        }

        return data.map((patient: Record<string, unknown>) => mapPatientRow(patient))
    } catch (error) {
        console.error('Error while fetching patients:', error);
        return [];
    }
}

/**
 * Fetches the patient data by fiscal code from the API and returns an array of patient objects with id, name, fiscalCode, and visitsCount.
 * @param fiscalCode  
 * @returns  array of patient objects with id, name, fiscalCode, and visitsCount.
 */
export const fetchPatientByFiscalCode = async (fiscalCode: string): Promise<PatientSectionRow[]> => {
    try {
        const { data } = await apiClient.get('/patient/by-fiscal-code', { params: { fiscalCode }, })
        if (!data) {
            return []
        }

        return [mapPatientRow(data as Record<string, unknown>)]
    } catch (error) {
        console.error('Error while fetching patient by fiscal code:', error)
        return []
    }
}

/**
 * Fetches the raw patient data by fiscal code (with all fields including email, phoneNumber, user relation).
 * @param fiscalCode
 * @returns raw patient object or null if not found.
 */
export const fetchPatientRawByFiscalCode = async (fiscalCode: string): Promise<Record<string, unknown> | null> => {
    try {
        const { data } = await apiClient.get('/patient/by-fiscal-code', { params: { fiscalCode } })
        return data as Record<string, unknown>
    } catch (error) {
        console.error('Error while fetching patient by fiscal code:', error)
        return null
    }
}

/**
 * GET /patient/fiscal-codes
 * Returns all non-null fiscal codes for autocomplete suggestions.
 * @returns array of fiscal code strings.
 */
export const fetchFiscalCodes = async (): Promise<string[]> => {
    try {
        const { data } = await apiClient.get('/patient/fiscal-codes')
        if (!data) {
            return []
        }
        return data as string[]
    } catch (error) {
        console.error('Error while fetching fiscal codes:', error)
        return []
    }
}

/**
 * PUT /patient/:id
 * Updates a patient record.
 * @param id - patient ID
 * @param patientData - object with fields to update
 * @returns the updated patient data.
 */
export const updatePatient = async (id: number, patientData: Record<string, unknown>): Promise<Record<string, unknown> | null> => {
    try {
        const { data } = await apiClient.put(`/patient/${id}`, patientData)
        return data as Record<string, unknown>
    } catch (error) {
        console.error('Error while updating patient:', error)
        return null
    }
}

/**
 * DELETE /patient/:id
 * Deletes a patient by ID.
 * @param id - patient ID
 * @returns true if deleted successfully.
 */
export const deletePatientById = async (id: number): Promise<boolean> => {
    try {
        await apiClient.delete(`/patient/${id}`)
        return true
    } catch (error) {
        console.error('Error while deleting patient:', error)
        return false
    }
}

export type UserSectionRow = {
    id: number
    name: string
    email: string
    role: string
    specialization: string
    phoneNumber: string
    status: string
}

const mapUserRow = (user: Record<string, unknown>): UserSectionRow => ({
    id: Number(user.id),
    name: (user.name as string | undefined) ?? 'N/A',
    email: (user.email as string | undefined) ?? 'N/A',
    role: (user.role as string | undefined) ?? 'N/A',
    specialization: (user.specialization as string | undefined) ?? 'N/A',
    phoneNumber: (user.phoneNumber as string | undefined) ?? 'N/A',
    status: 'Active',
})

/**
 * Fetches the list of users from the API and returns an array of user objects.
 * @returns  array of user objects with id, name, email, role, specialization, and phone number.
 */
export const fetchUsers = async (): Promise<UserSectionRow[]> => {
    try {
        const { data } = await apiClient.get('/users')
        if (!data) {
            return []
        }
        return data.map((user: Record<string, unknown>) => mapUserRow(user))
    } catch (error) {
        console.error('Error while fetching users:', error);
        return [];
    }
}
