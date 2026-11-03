import apiClient from './axios_client';
const formatAppointmentTime = (startTime) => {
    if (!startTime) {
        return 'N/A';
    }
    const timePart = startTime.includes('T') ? startTime.split('T')[1] : startTime;
    return timePart.slice(0, 5);
};
const formatAppointmentDate = (date) => {
    if (!date) {
        return 'N/A';
    }
    return date.slice(0, 10);
};
const mapAppointmentStatus = (status) => {
    switch ((status ?? '').toUpperCase()) {
        case 'COMPLETED':
            return { status: 'Completed', statusClass: 'completed' };
        case 'CANCELED':
            return { status: 'Canceled', statusClass: 'canceled' };
        case 'SCHEDULED':
            return { status: 'Scheduled', statusClass: 'confirmed' };
        default:
            return { status: status ?? 'N/A', statusClass: 'pending' };
    }
};
const mapAppointmentRow = (appointment) => {
    const patient = appointment.patient;
    const doctor = appointment.doctor;
    const doctorUser = doctor?.user;
    const invoice = appointment.invoice;
    const payments = invoice?.payments ?? [];
    const directPaymentMethod = appointment.paymentMethod?.trim() ?? null;
    const nestedPaymentMethod = payments.length ? payments[0]?.method ?? null : null;
    const paymentMethod = directPaymentMethod ?? nestedPaymentMethod ?? null;
    const statusValue = appointment.status?.toUpperCase() ?? 'SCHEDULED';
    const { status, statusClass } = mapAppointmentStatus(appointment.status);
    return {
        id: Number(appointment.id),
        date: formatAppointmentDate(appointment.date),
        time: formatAppointmentTime(appointment.start_time),
        patient: patient?.name ?? 'N/A',
        patientFiscalCode: patient?.fiscalCode ?? 'N/A',
        doctor: doctorUser?.name ?? 'N/A',
        status,
        statusClass,
        startTime: formatAppointmentTime(appointment.start_time),
        description: appointment.description ?? '',
        paid: statusValue === 'SCHEDULED' || statusValue === 'CANCELED' ? null : paymentMethod ?? null,
        paymentMethod,
    };
};
/**
 * GET /appointments
 *
 * Fetches the list of appointments from the API
 * and returns an array of appointment objects with id, time, patient, doctor, and status.
 * @returns  array of appointment objects with id, start_time, patient, doctor, and status.
 */
export const fetchAppointments = async () => {
    try {
        const { data } = await apiClient.get('/appointments');
        if (!data) {
            return [];
        }
        return data.map((appointment) => mapAppointmentRow(appointment));
    }
    catch (error) {
        console.error('Error while fetching appointments:', error);
        return [];
    }
};
/**
 * GET /appointments/by-patient
 *
 *  Fetches the list of appointments by fiscal code from the API
 *  and returns an array of appointment objects with id, time, patient, doctor, and status.
 * @param fiscalCode
 * @returns  array of appointment objects with id, time, patient, doctor, and status.
 */
export const fetchAppByFiscalCode = async (fiscalCode) => {
    try {
        const { data } = await apiClient.get('/appointments/by-patient', { params: { patientSearch: fiscalCode }, });
        if (!data) {
            return [];
        }
        return data.map((appointment) => ({
            id: Number(appointment.id),
            time: appointment.start_time ?? 'N/A',
            patient: appointment.patient?.user?.name ?? appointment.patient?.name ?? 'Patient Name Unavailable',
            doctor: appointment.doctor?.user?.name ?? appointment.doctor?.name ?? 'Doctor Name Unavailable',
            status: appointment.status ?? 'N/A',
        }));
    }
    catch (error) {
        console.error('Error while fetching appointments by fiscal code:', error);
        return [];
    }
};
/**
 * GET /appointments/by-doctor
 *
 * Fetches the list of appointments by doctor name from the API
 * and returns an array of appointment objects with id, time, patient, doctor, and status.
 * @param doctorName
 * @returns  array of appointment objects with id, time, patient, doctor, and status.
 */
export const fetchAppByDoctorName = async (doctorId) => {
    try {
        const { data } = await apiClient.get('/appointments/by-doctor', { params: { doctorId: Number(doctorId) }, });
        if (!data) {
            return [];
        }
        return data.map((appointment) => ({
            id: Number(appointment.id),
            time: appointment.start_time ?? 'N/A',
            patient: appointment.patient?.user?.name ?? appointment.patient?.name ?? 'Patient Name Unavailable',
            doctor: appointment.doctor?.user?.name ?? appointment.doctor?.name ?? 'Doctor Name Unavailable',
            status: appointment.status ?? 'N/A',
        }));
    }
    catch (error) {
        console.error('Error while fetching appointments by doctor id:', error);
        return [];
    }
};
/**
 * GET /appointments/by-date
 *
 * Fetches the list of appointments by date from the API
 * and returns an array of appointment objects with id, time, patient, doctor, and status.
 * @param date
 * @returns  array of appointment objects with id, time, patient, doctor, and status.
 */
export const fetchAppByDate = async (date) => {
    try {
        const { data } = await apiClient.get('/appointments/by-date', { params: { date } });
        if (!data) {
            return [];
        }
        return data.map((appointment) => mapAppointmentRow(appointment));
    }
    catch (error) {
        console.error('Error while fetching appointments by date:', error);
        return [];
    }
};
const mapDoctorRow = (doctor) => {
    const user = doctor.user;
    return {
        id: Number(doctor.id),
        name: user?.name ?? 'N/A',
        specialization: doctor.specialization ?? 'N/A',
        availability: 'N/A',
        appointments: Number(doctor._count?.appointments) || 0,
        status: 'Active',
    };
};
const mapDoctorUserRow = (doctor) => ({
    id: Number(doctor.id),
    userId: Number(doctor.userId),
    name: doctor.name ?? 'N/A',
    specialization: doctor.specialization ?? 'N/A',
    email: doctor.email ?? 'N/A',
    phoneNumber: doctor.phoneNumber ?? 'N/A',
});
/**
 * GET /doctors
 *  Fetches the list of doctors from the API and returns an array of doctor objects with id and name.
 * @returns array of doctor objects with id and name.
 */
export const fetchDoctors = async () => {
    try {
        const { data } = await apiClient.get('/doctors');
        if (!data) {
            return [];
        }
        return data.map((doctor) => mapDoctorRow(doctor));
    }
    catch (error) {
        console.error('Error while fetching doctors:', error);
        return [];
    }
};
/**
 * GET /doctors
 * Fetches the list of doctors with related user details.
 * @returns array of doctor objects with userId, name, specialization, email, and phoneNumber.
 */
export const fetchDoctorUsers = async () => {
    try {
        const { data } = await apiClient.get('/doctors');
        if (!data) {
            return [];
        }
        return data.map((doctor) => mapDoctorUserRow(doctor));
    }
    catch (error) {
        console.error('Error while fetching doctor user details:', error);
        return [];
    }
};
/**
 * GET /appointments/by-doctor
 *
 * Fetches appointments using a doctor id.
 * @param doctorId
 * @returns array of appointment objects.
 */
export const fetchByDoctorName = async (doctorId) => {
    try {
        const { data } = await apiClient.get('/appointments/by-doctor', { params: { doctorId: Number(doctorId) }, });
        if (!data) {
            return [];
        }
        return data.map((appointment) => ({
            id: Number(appointment.id),
            time: appointment.start_time ?? 'N/A',
            patient: appointment.patient?.user?.name ?? appointment.patient?.name ?? 'Patient Name Unavailable',
            doctor: appointment.doctor?.user?.name ?? appointment.doctor?.name ?? 'Doctor Name Unavailable',
            status: appointment.status ?? 'N/A',
        }));
    }
    catch (error) {
        console.error('Error while fetching appointments by doctor id:', error);
        return [];
    }
};
const formatDateOnly = (value) => {
    if (!value) {
        return 'N/A';
    }
    if (typeof value === 'string') {
        return value.slice(0, 10);
    }
    return value.toISOString().slice(0, 10);
};
const mapPatientRow = (patient) => {
    const user = patient.user;
    const appointments = patient.appointments;
    const latestAppointment = appointments?.[0];
    return {
        id: Number(patient.id),
        name: patient.name ?? user?.name ?? 'N/A',
        fiscalCode: patient.fiscalCode ?? 'N/A',
        phone: 'N/A',
        lastVisit: formatDateOnly(latestAppointment?.date),
    };
};
/**
 * Fetches the list of patients from the API and returns an array of patient objects with id, name, fiscalCode, and visitsCount.
 * @returns array of patient objects with id, name, fiscalCode, and visitsCount.
 */
export const fetchPatients = async () => {
    try {
        const { data } = await apiClient.get('/patients');
        if (!data) {
            return [];
        }
        return data.map((patient) => mapPatientRow(patient));
    }
    catch (error) {
        console.error('Error while fetching patients:', error);
        return [];
    }
};
/**
 * Fetches the patient data by fiscal code from the API and returns an array of patient objects with id, name, fiscalCode, and visitsCount.
 * @param fiscalCode
 * @returns  array of patient objects with id, name, fiscalCode, and visitsCount.
 */
export const fetchPatientByFiscalCode = async (fiscalCode) => {
    try {
        const { data } = await apiClient.get('/patient/by-fiscal-code', { params: { fiscalCode }, });
        if (!data) {
            return [];
        }
        return [mapPatientRow(data)];
    }
    catch (error) {
        console.error('Error while fetching patient by fiscal code:', error);
        return [];
    }
};
/**
 * Fetches the raw patient data by fiscal code (with all fields including email, phoneNumber, user relation).
 * @param fiscalCode
 * @returns raw patient object or null if not found.
 */
export const fetchPatientRawByFiscalCode = async (fiscalCode) => {
    try {
        const { data } = await apiClient.get('/patient/by-fiscal-code', { params: { fiscalCode } });
        return data;
    }
    catch (error) {
        console.error('Error while fetching patient by fiscal code:', error);
        return null;
    }
};
/**
 * GET /patient/fiscal-codes
 * Returns all non-null fiscal codes for autocomplete suggestions.
 * @returns array of fiscal code strings.
 */
export const fetchFiscalCodes = async () => {
    try {
        const { data } = await apiClient.get('/patient/fiscal-codes');
        if (!data) {
            return [];
        }
        return data;
    }
    catch (error) {
        console.error('Error while fetching fiscal codes:', error);
        return [];
    }
};
/**
 * PUT /patient/:id
 * Updates a patient record.
 * @param id - patient ID
 * @param patientData - object with fields to update
 * @returns the updated patient data.
 */
export const updatePatient = async (id, patientData) => {
    try {
        const { data } = await apiClient.put(`/patient/${id}`, patientData);
        return data;
    }
    catch (error) {
        console.error('Error while updating patient:', error);
        return null;
    }
};
/**
 * DELETE /patient/:id
 * Deletes a patient by ID.
 * @param id - patient ID
 * @returns true if deleted successfully.
 */
export const deletePatientById = async (id) => {
    try {
        await apiClient.delete(`/patient/${id}`);
        return true;
    }
    catch (error) {
        console.error('Error while deleting patient:', error);
        return false;
    }
};
const mapUserRow = (user) => ({
    id: Number(user.id),
    name: user.name ?? 'N/A',
    email: user.email ?? 'N/A',
    role: user.role ?? 'N/A',
    specialization: user.specialization ?? 'N/A',
    phoneNumber: user.phoneNumber ?? 'N/A',
    status: 'Active',
});
/**
 * Fetches the list of users from the API and returns an array of user objects.
 * @returns  array of user objects with id, name, email, role, specialization, and phone number.
 */
export const fetchUsers = async () => {
    try {
        const { data } = await apiClient.get('/users');
        if (!data) {
            return [];
        }
        return data.map((user) => mapUserRow(user));
    }
    catch (error) {
        console.error('Error while fetching users:', error);
        return [];
    }
};
