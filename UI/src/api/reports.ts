import apiClient from './axios_client'

export type AppointmentTimeframe = 'today' | 'month' | 'year' | 'all'

export type AppointmentTrendPoint = {
    label: string
    count: number
}

export type FinancialReport = {
    collectedTotal: number
    collectedThisMonth: number
    completedPayments: number
    pendingInvoiceTotal: number
    pendingInvoices: number
}

const timeframeEndpoint: Record<AppointmentTimeframe, string> = {
    today: '/reports/appointments/daily',
    month: '/reports/appointments/monthly',
    year: '/reports/appointments/yearly',
    all: '/reports/appointments/all',
}

export const fetchAppointmentCount = async (timeframe: AppointmentTimeframe) => {
    const { data } = await apiClient.get<{ count: number }>(timeframeEndpoint[timeframe])
    return data.count
}

export const fetchAppointmentStatusCounts = async () => {
    const [completed, canceled] = await Promise.all([
        apiClient.get<{ count: number }>('/reports/appointments/completed'),
        apiClient.get<{ count: number }>('/reports/appointments/canceled'),
    ])

    return { completed: completed.data.count, canceled: canceled.data.count }
}

export const fetchAppointmentTrends = async (timeframe: AppointmentTimeframe) => {
    const { data } = await apiClient.get<AppointmentTrendPoint[]>('/reports/appointments/trends', {
        params: { timeframe },
    })
    return data
}

export const fetchFinancialReport = async () => {
    const { data } = await apiClient.get<FinancialReport>('/reports/financial')
    return data
}