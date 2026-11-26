<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

interface OrderRow {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  total: number
  status: string
  paymentStatus: string
  createdAt: string
  archivedAt: string | null
}

const statusOptions = [
  { label: 'All statuses', value: 'all' },
  { label: 'Pending confirmation', value: 'pending_confirmation' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Processing', value: 'processing' },
  { label: 'Shipped', value: 'shipped' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Failed delivery', value: 'failed_delivery' },
  { label: 'Returned', value: 'returned' },
]

const archivedOptions = [
  { label: 'Active orders', value: 'active' },
  { label: 'Archived orders', value: 'archived' },
  { label: 'All orders', value: 'all' },
]

const statusColor: Record<string, string> = {
  pending_confirmation: 'neutral',
  confirmed: 'info',
  processing: 'info',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'error',
  failed_delivery: 'error',
  returned: 'warning',
}

const toast = useToast()
const rows = ref<OrderRow[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 20
const search = ref('')
const status = ref('')
const archived = ref('active')
const dateFrom = ref('')
const dateTo = ref('')
const loading = ref(true)
const archiving = ref<string | null>(null)

// USelect can't have an item with value: '' (reserved for "no selection"),
// so "All statuses" uses an 'all' sentinel here and is translated back to '' for the filter.
const statusSelectValue = computed({
  get: () => status.value || 'all',
  set: (v: string) => { status.value = v === 'all' ? '' : v },
})

async function load() {
  loading.value = true
  try {
    const result = await apiFetch<{ rows: OrderRow[], total: number }>('/api/admin/orders', {
      query: {
        page: page.value,
        pageSize,
        search: search.value || undefined,
        status: status.value || undefined,
        archived: archived.value,
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
      },
    })
    rows.value = result.rows
    total.value = result.total
  }
  catch (e) {
    toast.add({ title: 'Failed to load orders', description: apiErrorMessage(e), color: 'error' })
  }
  finally {
    loading.value = false
  }
}

async function toggleArchive(order: OrderRow) {
  archiving.value = order.id
  try {
    const action = order.archivedAt ? 'unarchive' : 'archive'
    await apiFetch(`/api/admin/orders/${order.id}/${action}`, { method: 'POST', body: {} })
    toast.add({ title: order.archivedAt ? 'Order unarchived' : 'Order archived', color: 'success' })
    await load()
  }
  catch (e) {
    toast.add({ title: 'Failed to update order', description: apiErrorMessage(e), color: 'error' })
  }
  finally {
    archiving.value = null
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

watch([page, status, archived], load)
onMounted(load)
</script>

<template>
  <div>
    <h1 class="font-display text-2xl">
      Orders
    </h1>

    <div class="mt-4 flex flex-wrap items-end gap-3">
      <UInput v-model="search" placeholder="Search by reference, name or phone…" icon="i-lucide-search" @keyup.enter="load" />
      <USelect v-model="statusSelectValue" :items="statusOptions" />
      <USelect v-model="archived" :items="archivedOptions" />
      <UFormField label="From">
        <UInput v-model="dateFrom" type="date" @change="load" />
      </UFormField>
      <UFormField label="To">
        <UInput v-model="dateTo" type="date" @change="load" />
      </UFormField>
      <UButton variant="soft" @click="load">Search</UButton>
    </div>

    <div class="mt-6 overflow-hidden rounded-lg border border-stone-200 bg-white">
      <table class="w-full text-sm">
        <thead class="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
          <tr>
            <th class="px-4 py-3">Reference</th>
            <th class="px-4 py-3">Customer</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3">Payment</th>
            <th class="px-4 py-3">Total</th>
            <th class="px-4 py-3">Date</th>
            <th class="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="7" class="px-4 py-8 text-center text-stone-400">Loading…</td>
          </tr>
          <tr v-else-if="!rows.length">
            <td colspan="7" class="px-4 py-8 text-center text-stone-400">No orders found.</td>
          </tr>
          <tr v-for="order in rows" :key="order.id" class="border-t border-stone-100">
            <td class="px-4 py-3 font-medium">
              <NuxtLink :to="`/admin/orders/${order.id}`" class="hover:underline">{{ order.orderNumber }}</NuxtLink>
            </td>
            <td class="px-4 py-3">
              {{ order.customerName }}
              <p class="text-xs text-stone-400">{{ order.customerPhone }}</p>
            </td>
            <td class="px-4 py-3">
              <UBadge size="xs" :color="statusColor[order.status] ?? 'neutral'" variant="subtle">{{ order.status.replace('_', ' ') }}</UBadge>
              <UBadge v-if="order.archivedAt" size="xs" color="neutral" variant="outline" class="ms-1">Archived</UBadge>
            </td>
            <td class="px-4 py-3">
              <UBadge size="xs" :color="order.paymentStatus === 'paid' ? 'success' : 'neutral'" variant="subtle">{{ order.paymentStatus }}</UBadge>
            </td>
            <td class="px-4 py-3">{{ formatPrice(order.total) }}</td>
            <td class="px-4 py-3 text-stone-500">{{ formatDate(order.createdAt) }}</td>
            <td class="px-4 py-3 text-right">
              <UButton
                size="xs" variant="soft" :color="order.archivedAt ? 'primary' : 'neutral'"
                :loading="archiving === order.id"
                @click="toggleArchive(order)"
              >
                {{ order.archivedAt ? 'Unarchive' : 'Archive' }}
              </UButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-4 flex items-center justify-between text-sm text-stone-500">
      <span>{{ total }} orders</span>
      <div class="flex gap-2">
        <UButton size="xs" variant="soft" :disabled="page <= 1" @click="page--">Previous</UButton>
        <UButton size="xs" variant="soft" :disabled="page * pageSize >= total" @click="page++">Next</UButton>
      </div>
    </div>
  </div>
</template>
