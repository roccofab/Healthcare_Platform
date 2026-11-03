import apiClient from './axios_client';
const timeframeEndpoint = {
    today: '/reports/appointments/daily',
    month: '/reports/appointments/monthly',
    year: '/reports/appointments/yearly',
    all: '/reports/appointments/all',
};
export const fetchAppointmentCount = async (timeframe) => {
    const { data } = await apiClient.get(timeframeEndpoint[timeframe]);
    return data.count;
};
export const fetchAppointmentStatusCounts = async () => {
    const [completed, canceled] = await Promise.all([
        apiClient.get('/reports/appointments/completed'),
        apiClient.get('/reports/appointments/canceled'),
    ]);
    return { completed: completed.data.count, canceled: canceled.data.count };
};
export const fetchAppointmentTrends = async (timeframe) => {
    const { data } = await apiClient.get('/reports/appointments/trends', {
        params: { timeframe },
    });
    return data;
};
export const fetchFinancialReport = async () => {
    const { data } = await apiClient.get('/reports/financial');
    return data;
};
