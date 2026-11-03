import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Chart, CategoryScale, Filler, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { fetchAppointmentCount, fetchAppointmentStatusCounts, fetchAppointmentTrends, fetchFinancialReport, } from '../api/reports';
Chart.register(CategoryScale, Filler, LinearScale, LineController, LineElement, PointElement, Tooltip);
const timeframes = [
    { label: 'Today', value: 'today' },
    { label: 'Current Month', value: 'month' },
    { label: 'Current Year', value: 'year' },
    { label: 'All Time', value: 'all' },
];
const timeframe = ref('month');
const appointmentCount = ref(0);
const completedCount = ref(0);
const canceledCount = ref(0);
const appointmentTrend = ref([]);
const financialReport = ref(null);
const loading = ref(true);
const error = ref(false);
const chartCanvas = ref(null);
let appointmentChart = null;
const timeframeLabel = computed(() => timeframes.find((option) => option.value === timeframe.value)?.label);
const chartData = computed(() => ({
    labels: appointmentTrend.value.map((entry) => entry.label),
    values: appointmentTrend.value.map((entry) => entry.count),
}));
const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
        mode: 'nearest',
        intersect: false,
    },
    plugins: {
        legend: { display: false },
        tooltip: {
            position: 'nearest',
            yAlign: 'bottom',
            displayColors: false,
            padding: 5,
            caretPadding: 5,
            bodyFont: { size: 11, weight: 'bold' },
            callbacks: {
                title: () => '',
                label: (context) => String(context.parsed.y),
            },
        },
    },
    scales: {
        x: {
            title: { display: true, text: 'Time', color: '#718084', font: { size: 11 } },
            grid: { display: false },
            ticks: { color: '#718084', maxRotation: 0, autoSkip: true },
            border: { display: false },
        },
        y: {
            beginAtZero: true,
            title: { display: true, text: 'Appointments', color: '#718084', font: { size: 11 } },
            ticks: { color: '#718084', precision: 0 },
            grid: { color: 'rgba(113, 128, 132, 0.16)' },
            border: { display: false },
        },
    },
};
const renderAppointmentChart = () => {
    if (!chartCanvas.value)
        return;
    if (appointmentChart) {
        appointmentChart.data.labels = chartData.value.labels;
        appointmentChart.data.datasets[0].data = chartData.value.values;
        appointmentChart.update();
        return;
    }
    appointmentChart = new Chart(chartCanvas.value, {
        type: 'line',
        data: {
            labels: chartData.value.labels,
            datasets: [{
                    data: chartData.value.values,
                    borderColor: '#287d64',
                    borderWidth: 2,
                    fill: false,
                    tension: 0.25,
                    pointRadius: 0,
                    pointHitRadius: 10,
                    pointHoverRadius: 5,
                    pointBackgroundColor: '#287d64',
                    pointHoverBackgroundColor: '#c96b57',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                }],
        },
        options: chartOptions,
    });
};
const formatCurrency = (amount) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount);
// Fetch the selected-period count and the shared status, trend, and finance metrics.
const loadReport = async () => {
    loading.value = true;
    error.value = false;
    try {
        const [count, statuses, trends, finances] = await Promise.all([
            fetchAppointmentCount(timeframe.value),
            fetchAppointmentStatusCounts(),
            fetchAppointmentTrends(timeframe.value),
            fetchFinancialReport(),
        ]);
        appointmentCount.value = count;
        completedCount.value = statuses.completed;
        canceledCount.value = statuses.canceled;
        appointmentTrend.value = trends;
        financialReport.value = finances;
    }
    catch (loadError) {
        error.value = true;
        console.error('Error while loading reports', loadError);
    }
    finally {
        loading.value = false;
    }
};
// Changing the timeframe refreshes the report data from the API.
watch(timeframe, loadReport);
watch([chartData, loading, error], async () => {
    await nextTick();
    if (loading.value || error.value || chartData.value.labels.length === 0) {
        appointmentChart?.destroy();
        appointmentChart = null;
        return;
    }
    renderAppointmentChart();
}, { flush: 'post' });
onMounted(loadReport);
onBeforeUnmount(() => appointmentChart?.destroy());
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['reports-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['reports-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['section-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['reports-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['section-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['section-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['timeframe-control']} */ ;
/** @type {__VLS_StyleScopedClasses['timeframe-control']} */ ;
/** @type {__VLS_StyleScopedClasses['timeframe-control']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-metric']} */ ;
/** @type {__VLS_StyleScopedClasses['status-metric']} */ ;
/** @type {__VLS_StyleScopedClasses['status-metric']} */ ;
/** @type {__VLS_StyleScopedClasses['status-dot']} */ ;
/** @type {__VLS_StyleScopedClasses['chart-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['chart-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['chart-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['chart-unit']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-metric']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-metric']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-metric']} */ ;
/** @type {__VLS_StyleScopedClasses['error-message']} */ ;
/** @type {__VLS_StyleScopedClasses['error-message']} */ ;
/** @type {__VLS_StyleScopedClasses['reports-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['section-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['reports-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['updated-label']} */ ;
/** @type {__VLS_StyleScopedClasses['timeframe-control']} */ ;
/** @type {__VLS_StyleScopedClasses['timeframe-control']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-metric']} */ ;
/** @type {__VLS_StyleScopedClasses['status-metric']} */ ;
/** @type {__VLS_StyleScopedClasses['trend-chart']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-metric']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
    ...{ class: "reports-page" },
});
/** @type {__VLS_StyleScopedClasses['reports-page']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
    ...{ class: "reports-heading" },
});
/** @type {__VLS_StyleScopedClasses['reports-heading']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.h1, __VLS_intrinsics.h1)({});
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "error-message" },
        role: "alert",
    });
    /** @type {__VLS_StyleScopedClasses['error-message']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.loadReport) },
        type: "button",
    });
}
__VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
    ...{ class: "report-section appointments-section" },
    'aria-labelledby': "appointments-heading",
});
/** @type {__VLS_StyleScopedClasses['report-section']} */ ;
/** @type {__VLS_StyleScopedClasses['appointments-section']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "section-heading" },
});
/** @type {__VLS_StyleScopedClasses['section-heading']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
    id: "appointments-heading",
});
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "timeframe-control" },
    role: "group",
    'aria-label': "Period of the appointments report",
});
/** @type {__VLS_StyleScopedClasses['timeframe-control']} */ ;
for (const [option] of __VLS_vFor((__VLS_ctx.timeframes))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.timeframe = option.value;
                // @ts-ignore
                [error, loadReport, timeframes, timeframe,];
            } },
        key: (option.value),
        type: "button",
        'aria-pressed': (__VLS_ctx.timeframe === option.value),
        ...{ class: ({ selected: __VLS_ctx.timeframe === option.value }) },
    });
    /** @type {__VLS_StyleScopedClasses['selected']} */ ;
    (option.label);
    // @ts-ignore
    [timeframe, timeframe,];
}
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "section-error" },
    });
    /** @type {__VLS_StyleScopedClasses['section-error']} */ ;
}
else {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "appointment-content" },
        'aria-busy': (__VLS_ctx.loading),
    });
    /** @type {__VLS_StyleScopedClasses['appointment-content']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "appointment-summary" },
    });
    /** @type {__VLS_StyleScopedClasses['appointment-summary']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "primary-metric" },
    });
    /** @type {__VLS_StyleScopedClasses['primary-metric']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "metric-label" },
    });
    /** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
    (__VLS_ctx.timeframeLabel);
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.loading ? '—' : __VLS_ctx.appointmentCount);
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "metric-caption" },
    });
    /** @type {__VLS_StyleScopedClasses['metric-caption']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "status-metric completed-metric" },
    });
    /** @type {__VLS_StyleScopedClasses['status-metric']} */ ;
    /** @type {__VLS_StyleScopedClasses['completed-metric']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "status-dot" },
    });
    /** @type {__VLS_StyleScopedClasses['status-dot']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.loading ? '—' : __VLS_ctx.completedCount);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "status-metric canceled-metric" },
    });
    /** @type {__VLS_StyleScopedClasses['status-metric']} */ ;
    /** @type {__VLS_StyleScopedClasses['canceled-metric']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "status-dot" },
    });
    /** @type {__VLS_StyleScopedClasses['status-dot']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.loading ? '—' : __VLS_ctx.canceledCount);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "trend-chart" },
    });
    /** @type {__VLS_StyleScopedClasses['trend-chart']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "chart-heading" },
    });
    /** @type {__VLS_StyleScopedClasses['chart-heading']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (__VLS_ctx.timeframeLabel);
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "chart-unit" },
    });
    /** @type {__VLS_StyleScopedClasses['chart-unit']} */ ;
    if (__VLS_ctx.loading) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "chart-empty" },
        });
        /** @type {__VLS_StyleScopedClasses['chart-empty']} */ ;
    }
    else if (__VLS_ctx.appointmentTrend.length === 0) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "chart-empty" },
        });
        /** @type {__VLS_StyleScopedClasses['chart-empty']} */ ;
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "line-chart" },
        });
        /** @type {__VLS_StyleScopedClasses['line-chart']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.canvas, __VLS_intrinsics.canvas)({
            ref: "chartCanvas",
            role: "img",
            'aria-label': (`Appointments over time: ${__VLS_ctx.timeframeLabel?.toLowerCase() ?? 'selected period'}`),
        });
    }
}
__VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
    ...{ class: "report-section finance-section" },
    'aria-labelledby': "finance-heading",
});
/** @type {__VLS_StyleScopedClasses['report-section']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-section']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "section-heading finance-heading" },
});
/** @type {__VLS_StyleScopedClasses['section-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-heading']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
    id: "finance-heading",
});
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: "finance-note" },
});
/** @type {__VLS_StyleScopedClasses['finance-note']} */ ;
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "section-error" },
    });
    /** @type {__VLS_StyleScopedClasses['section-error']} */ ;
}
else {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "finance-metrics" },
        'aria-busy': (__VLS_ctx.loading),
    });
    /** @type {__VLS_StyleScopedClasses['finance-metrics']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.article, __VLS_intrinsics.article)({
        ...{ class: "finance-metric collected-total" },
    });
    /** @type {__VLS_StyleScopedClasses['finance-metric']} */ ;
    /** @type {__VLS_StyleScopedClasses['collected-total']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "metric-label" },
    });
    /** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.loading ? '—' : __VLS_ctx.formatCurrency(__VLS_ctx.financialReport?.collectedTotal ?? 0));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "metric-caption" },
    });
    /** @type {__VLS_StyleScopedClasses['metric-caption']} */ ;
    (__VLS_ctx.financialReport?.completedPayments ?? 0);
    __VLS_asFunctionalElement1(__VLS_intrinsics.article, __VLS_intrinsics.article)({
        ...{ class: "finance-metric" },
    });
    /** @type {__VLS_StyleScopedClasses['finance-metric']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "metric-label" },
    });
    /** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.loading ? '—' : __VLS_ctx.formatCurrency(__VLS_ctx.financialReport?.collectedThisMonth ?? 0));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "metric-caption" },
    });
    /** @type {__VLS_StyleScopedClasses['metric-caption']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.article, __VLS_intrinsics.article)({
        ...{ class: "finance-metric pending-metric" },
    });
    /** @type {__VLS_StyleScopedClasses['finance-metric']} */ ;
    /** @type {__VLS_StyleScopedClasses['pending-metric']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "metric-label" },
    });
    /** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.loading ? '—' : __VLS_ctx.formatCurrency(__VLS_ctx.financialReport?.pendingInvoiceTotal ?? 0));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "metric-caption" },
    });
    /** @type {__VLS_StyleScopedClasses['metric-caption']} */ ;
    (__VLS_ctx.financialReport?.pendingInvoices ?? 0);
}
// @ts-ignore
[error, error, loading, loading, loading, loading, loading, loading, loading, loading, loading, timeframeLabel, timeframeLabel, timeframeLabel, appointmentCount, completedCount, canceledCount, appointmentTrend, formatCurrency, formatCurrency, formatCurrency, financialReport, financialReport, financialReport, financialReport, financialReport,];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
