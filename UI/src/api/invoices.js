import apiClient from './axios_client';
const formatInvoiceDate = (dateString) => {
    if (!dateString)
        return '';
    return dateString.split('T')[0];
};
const formatInvoiceTime = (dateString) => {
    if (!dateString)
        return '';
    return dateString.split('T')[1]?.slice(0, 5) || '';
};
export const fetchInvoicesByDate = async (date) => {
    try {
        const response = await apiClient.get(`/invoices/date/${date}`);
        return response.data.map((invoice) => ({
            id: invoice.id,
            appointmentId: invoice.appointmentId,
            invoiceDate: formatInvoiceDate(invoice.invoiceDate),
            total: invoice.total,
            status: invoice.status,
            patientName: invoice.appointment?.patient?.name || 'N/A',
            doctorName: invoice.appointment?.doctor?.user?.name || 'N/A',
            notes: invoice.notes,
            paymentMethod: invoice.payments?.[0]?.method ?? null,
        }));
    }
    catch (error) {
        console.error('Error fetching invoices by date:', error);
        throw error;
    }
};
export const fetchAllInvoices = async () => {
    try {
        const response = await apiClient.get('/invoices');
        return response.data.map((invoice) => ({
            id: invoice.id,
            appointmentId: invoice.appointmentId,
            invoiceDate: formatInvoiceDate(invoice.invoiceDate),
            total: invoice.total,
            status: invoice.status,
            patientName: invoice.appointment?.patient?.name || 'N/A',
            doctorName: invoice.appointment?.doctor?.user?.name || 'N/A',
            notes: invoice.notes,
            paymentMethod: invoice.payments?.[0]?.method ?? null,
        }));
    }
    catch (error) {
        console.error('Error fetching all invoices:', error);
        throw error;
    }
};
export const fetchInvoiceById = async (invoiceId) => {
    try {
        const response = await apiClient.get(`/invoices/${invoiceId}`);
        const invoice = response.data;
        return {
            id: invoice.id,
            appointmentId: invoice.appointmentId,
            invoiceDate: formatInvoiceDate(invoice.invoiceDate),
            total: invoice.total,
            status: invoice.status,
            patientName: invoice.appointment?.patient?.name || 'N/A',
            doctorName: invoice.appointment?.doctor?.user?.name || 'N/A',
            notes: invoice.notes,
            paymentMethod: invoice.payments?.[0]?.method ?? null,
        };
    }
    catch (error) {
        console.error('Error fetching invoice by ID:', error);
        throw error;
    }
};
export const createInvoice = async (invoiceData) => {
    try {
        const response = await apiClient.post('/invoices', {
            ...invoiceData,
        });
        const invoice = response.data;
        return {
            id: invoice.id,
            appointmentId: invoice.appointmentId,
            invoiceDate: formatInvoiceDate(invoice.invoiceDate),
            total: invoice.total,
            status: invoice.status,
            patientName: invoice.appointment?.patient?.name || 'N/A',
            doctorName: invoice.appointment?.doctor?.user?.name || 'N/A',
            notes: invoice.notes,
            paymentMethod: invoice.payments?.[0]?.method ?? invoiceData.paymentMethod ?? null,
        };
    }
    catch (error) {
        console.error('Error creating invoice:', error);
        throw error;
    }
};
export const updateInvoice = async (invoiceId, invoiceData) => {
    try {
        const response = await apiClient.put(`/invoices/${invoiceId}`, invoiceData);
        const invoice = response.data;
        return {
            id: invoice.id,
            appointmentId: invoice.appointmentId,
            invoiceDate: formatInvoiceDate(invoice.invoiceDate),
            total: invoice.total,
            status: invoice.status,
            patientName: invoice.appointment?.patient?.name || 'N/A',
            doctorName: invoice.appointment?.doctor?.user?.name || 'N/A',
            notes: invoice.notes,
        };
    }
    catch (error) {
        console.error('Error updating invoice:', error);
        throw error;
    }
};
export const deleteInvoice = async (invoiceId) => {
    try {
        await apiClient.delete(`/invoices/${invoiceId}`);
    }
    catch (error) {
        console.error('Error deleting invoice:', error);
        throw error;
    }
};
export const addPayment = async (paymentData) => {
    try {
        const response = await apiClient.post('/payments', {
            ...paymentData,
            paymentDate: new Date().toISOString(),
            status: 'COMPLETED',
        });
        return response.data;
    }
    catch (error) {
        console.error('Error adding payment:', error);
        throw error;
    }
};
export const fetchPayments = async () => {
    try {
        const response = await apiClient.get('/payments');
        return response.data;
    }
    catch (error) {
        console.error('Error fetching payments:', error);
        throw error;
    }
};
