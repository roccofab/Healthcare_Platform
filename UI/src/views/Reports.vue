<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart, CategoryScale, Filler, LinearScale, LineController, LineElement, PointElement, Tooltip, type ChartOptions } from 'chart.js'
import {
  fetchAppointmentCount,
  fetchAppointmentStatusCounts,
  fetchAppointmentTrends,
  fetchFinancialReport,
  type AppointmentTimeframe,
  type FinancialReport,
  type AppointmentTrendPoint,
} from '../api/reports'

Chart.register(CategoryScale, Filler, LinearScale, LineController, LineElement, PointElement, Tooltip)

const timeframes: { label: string; value: AppointmentTimeframe }[] = [
  { label: 'Today', value: 'today' },
  { label: 'Current Month', value: 'month' },
  { label: 'Current Year', value: 'year' },
  { label: 'All Time', value: 'all' },
]

const timeframe = ref<AppointmentTimeframe>('month')
const appointmentCount = ref(0)
const completedCount = ref(0)
const canceledCount = ref(0)
const appointmentTrend = ref<AppointmentTrendPoint[]>([])
const financialReport = ref<FinancialReport | null>(null)
const loading = ref(true)
const error = ref(false)
const chartCanvas = ref<HTMLCanvasElement | null>(null)
let appointmentChart: Chart<'line', number[], string> | null = null

const timeframeLabel = computed(() => timeframes.find((option) => option.value === timeframe.value)?.label)
const chartData = computed(() => ({
  labels: appointmentTrend.value.map((entry) => entry.label),
  values: appointmentTrend.value.map((entry) => entry.count),
}))

const chartOptions: ChartOptions<'line'> = {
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
}

const renderAppointmentChart = () => {
  if (!chartCanvas.value) return

  if (appointmentChart) {
    appointmentChart.data.labels = chartData.value.labels
    appointmentChart.data.datasets[0].data = chartData.value.values
    appointmentChart.update()
    return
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
  })
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount)

// Fetch the selected-period count and the shared status, trend, and finance metrics.
const loadReport = async () => {
  loading.value = true
  error.value = false

  try {
    const [count, statuses, trends, finances] = await Promise.all([
      fetchAppointmentCount(timeframe.value),
      fetchAppointmentStatusCounts(),
      fetchAppointmentTrends(timeframe.value),
      fetchFinancialReport(),
    ])

    appointmentCount.value = count
    completedCount.value = statuses.completed
    canceledCount.value = statuses.canceled
    appointmentTrend.value = trends
    financialReport.value = finances
  } catch (loadError) {
    error.value = true
    console.error('Error while loading reports', loadError)
  } finally {
    loading.value = false
  }
}

// Changing the timeframe refreshes the report data from the API.
watch(timeframe, loadReport)

watch([chartData, loading, error], async () => {
  await nextTick()

  if (loading.value || error.value || chartData.value.labels.length === 0) {
    appointmentChart?.destroy()
    appointmentChart = null
    return
  }

  renderAppointmentChart()
}, { flush: 'post' })

onMounted(loadReport)
onBeforeUnmount(() => appointmentChart?.destroy())
</script>

<template>
  <main class="reports-page">
    <header class="reports-heading">
      <div>
        <h1>Report</h1>
      </div>
    </header>

    <p v-if="error" class="error-message" role="alert">
      Error loading reports. Please check your connection and try again.
      <button type="button" @click="loadReport">Retry</button>
    </p>

    <section class="report-section appointments-section" aria-labelledby="appointments-heading">
      <div class="section-heading">
        <div>
          <h2 id="appointments-heading">Appointments</h2>
        </div>
        <div class="timeframe-control" role="group" aria-label="Period of the appointments report">
          <button
            v-for="option in timeframes"
            :key="option.value"
            type="button"
            :aria-pressed="timeframe === option.value"
            :class="{ selected: timeframe === option.value }"
            @click="timeframe = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <p v-if="error" class="section-error">Error loading appointment metrics. Please check your connection and try again.</p>
      <div v-else class="appointment-content" :aria-busy="loading">
        <div class="appointment-summary">
          <div class="primary-metric">
            <strong>{{ loading ? '—' : appointmentCount }}</strong>
          </div>
          <div class="status-metric completed-metric">
            <span class="status-dot"></span>
            <strong><span>Completed</span></strong>
            <strong>{{ loading ? '—' : completedCount }}</strong>
          </div>
          <div class="status-metric canceled-metric">
            <span class="status-dot"></span>
            <strong><span>Canceled</span></strong>
            <strong>{{ loading ? '—' : canceledCount }}</strong>
          </div>
        </div>

        <div class="trend-chart">

          <div v-if="loading" class="chart-empty">Loading…</div>
          <div v-else-if="appointmentTrend.length === 0" class="chart-empty">
            No appointments registered.
          </div>
          <div v-else class="line-chart">
            <canvas
              ref="chartCanvas"
              role="img"
              :aria-label="`Appointments over time: ${timeframeLabel?.toLowerCase() ?? 'selected period'}`"
            ></canvas>
          </div>
        </div>
      </div>
    </section>

    <section class="report-section finance-section" aria-labelledby="finance-heading">
      <div class="section-heading finance-heading">
        <div>
          <h2 id="finance-heading">Financial Report</h2>
        </div>
      </div>

      <p v-if="error" class="section-error">Financial data not available.</p>
      <div v-else class="finance-metrics" :aria-busy="loading">
        <article class="finance-metric collected-total">
          <span class="metric-label">Total Revenues</span>
          <strong>{{ loading ? '—' : formatCurrency(financialReport?.collectedTotal ?? 0) }}</strong>
          <span class="metric-caption">{{ financialReport?.completedPayments ?? 0 }} completed payments</span>
        </article>
        <article class="finance-metric">
          <span class="metric-label">Revenues This Month</span>
          <strong>{{ loading ? '—' : formatCurrency(financialReport?.collectedThisMonth ?? 0) }}</strong>
          <span class="metric-caption">Payments received in the current month</span>
        </article>
        <article class="finance-metric pending-metric">
          <span class="metric-label">Outstanding Invoices</span>
          <strong>{{ loading ? '—' : formatCurrency(financialReport?.pendingInvoiceTotal ?? 0) }}</strong>
          <span class="metric-caption">{{ financialReport?.pendingInvoices ?? 0 }} Invoices to be paid</span>
        </article>
      </div>
    </section>
  </main>
</template>

<style scoped>
.reports-page {
  --ink: #172d32;
  --muted: #718084;
  --line: #dfe7e5;
  --green-soft: #e7f2ed;
  --surface: #ffffff;
  min-height: 100%;
  padding: 2rem clamp(1rem, 4vw, 3.5rem) 3rem;
  color: var(--ink);
}

.reports-heading,
.section-heading,
.chart-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1.5rem;
}

.reports-heading {
  margin: 0 auto 2rem;
  max-width: 1120px;
}

.eyebrow,
.chart-unit {
  margin: 0 0 0.4rem;
  color: var(--green);
  font-size: 0.68rem;
  font-weight: 750;
  letter-spacing: 0.12em;
}

.reports-heading h1,
.section-heading h2 {
  margin: 0;
  font-weight: 500;
  letter-spacing: 0;
}

.reports-heading h1 {
  font-size: 2.4rem;
}

.updated-label,
.finance-note {
  margin: 0 0 0.35rem;
  color: var(--muted);
  font-size: 0.84rem;
}

.report-section {
  max-width: 1120px;
  margin: 0 auto;
  padding: 1.8rem 0 2rem;
  border-top: 1px solid var(--line);
}

.section-heading {
  align-items: flex-start;
  flex-direction: column;
  margin-bottom: 1.35rem;
}

.section-heading h2 {
  font-size: 1.55rem;
}

.timeframe-control {
  display: flex;
  padding: 4px;
  gap: 2px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--surface);
}

.timeframe-control button {
  min-height: 34px;
  padding: 0.45rem 0.75rem;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: #536367;
  font: inherit;
  font-size: 0.78rem;
  cursor: pointer;
}

.timeframe-control button.selected {
  background: var(--ink);
  color: white;
}

.timeframe-control button:focus-visible,
.error-message button:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}

.appointment-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.appointment-summary {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  border-bottom: 1px solid var(--line);
  padding-bottom: 1rem;
}

.primary-metric {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0.7rem 0 1.25rem;
}

.metric-label,
.status-metric > span:nth-child(2) {
  color: var(--muted);
  font-size: 0.8rem;
}

.primary-metric strong {
  margin: 0.15rem 0;
  font-size: 3.4rem;
  font-weight: 500;
  line-height: 1.1;
}

.metric-caption {
  color: var(--muted);
  font-size: 0.76rem;
}

.status-metric {
  display: grid;
  grid-template-columns: 9px 1fr auto;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 0;
  border-top: 1px solid var(--line);
}

.status-metric strong {
  font-size: 0.9rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--green);
}

.canceled-metric .status-dot {
  background: var(--coral);
}

.trend-chart {
  min-width: 0;
  padding: 0.75rem 0 0;
}

.chart-heading {
  align-items: flex-start;
  flex-direction: column;
  margin-bottom: 1rem;
}

.chart-heading h3 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 650;
}

.chart-heading p {
  margin: 0.25rem 0 0;
  color: var(--muted);
  font-size: 0.77rem;
}

.chart-unit {
  margin-top: 0.15rem;
  color: var(--muted);
  font-size: 0.6rem;
}

.line-chart {
  position: relative;
  height: 220px;
  width: 100%;
}

.chart-empty,
.section-error {
  display: grid;
  min-height: 180px;
  place-items: center;
  color: var(--muted);
  font-size: 0.85rem;
}

.finance-heading {
  margin-bottom: 1.25rem;
}

.finance-metrics {
  display: grid;
  grid-template-columns: 1fr;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.finance-metric {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  padding: 1.15rem 1.5rem 1.2rem 0;
}

.finance-metric + .finance-metric {
  padding-left: 0;
  border-top: 1px solid var(--line);
}

.finance-metric strong {
  overflow-wrap: anywhere;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(1.3rem, 2.5vw, 1.9rem);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.collected-total strong {
  color: var(--green);
}

.pending-metric strong {
  color: #a56637;
}

.error-message {
  max-width: 1120px;
  margin: -0.75rem auto 1.5rem;
  color: #9f3c32;
  font-size: 0.85rem;
}

.error-message button {
  margin-left: 0.5rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

@media (max-width: 700px) {
  .reports-heading,
  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .reports-heading {
    gap: 0.6rem;
  }

  .updated-label {
    margin: 0;
  }

  .timeframe-control {
    width: 100%;
  }

  .timeframe-control button {
    flex: 1;
    padding-inline: 0.3rem;
    font-size: 0.72rem;
  }

  .primary-metric strong {
    font-size: 2.8rem;
  }

  .status-metric {
    padding: 0.65rem 0;
  }

  .trend-chart {
    padding-top: 0;
  }

  .finance-heading {
    gap: 0.5rem;
  }

  .finance-metric {
    padding: 0.95rem 0;
  }
}
</style>
