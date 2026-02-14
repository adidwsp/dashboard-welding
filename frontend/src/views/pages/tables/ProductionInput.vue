<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import productionService from '@/services/Api'

// Data untuk line
const lines = ref([])
const selectedLines = ref([])
const showLineDropdown = ref(false)

// Data untuk dropdown shift (hanya 2 shift)
const shifts = ref([
  { value: 'Shift 1', text: 'Shift 1' },
  { value: 'Shift 2', text: 'Shift 2' }
])

// Filter data
const search = ref('')
const dateFrom = ref('')
const dateTo = ref('')

// Dialog untuk add/edit
const showDialog = ref(false)
const dialogTitle = ref('')
const editingItem = ref(null)

// Snackbar untuk notifikasi
const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')

// Data form
const formData = ref({
  line_id: '',
  tanggal: '',
  shift: 'Shift 1',
  target_qty: 0,
  actual_qty: 0,
  downtime: 0,
  operator_name: ''
})

// Data produksi
const productionData = ref([])
const isLoading = ref(false)

// Pagination
const itemsPerPage = ref(10)
const currentPage = ref(1)

// Computed properties
const filteredData = computed(() => {
  return productionData.value.filter(item => {
    // Search untuk operator atau line
    const searchTerm = search.value.toLowerCase()
    const matchesSearch = !searchTerm ||
      item.operator_name?.toLowerCase().includes(searchTerm) ||
      item.nama_line?.toLowerCase().includes(searchTerm)

    // Filter berdasarkan line yang dipilih
    const matchesLine = selectedLines.value.length === 0 ||
      selectedLines.value.includes(item.line_id.toString())

    // Filter berdasarkan tanggal
    const matchesDateFrom = !dateFrom.value ||
      new Date(item.tanggal) >= new Date(dateFrom.value)

    const matchesDateTo = !dateTo.value ||
      new Date(item.tanggal) <= new Date(dateTo.value)

    return matchesSearch && matchesLine && matchesDateFrom && matchesDateTo
  })
})

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredData.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredData.value.length / itemsPerPage.value)
})

// Computed untuk line dropdown label
const lineDropdownLabel = computed(() => {
  if (selectedLines.value.length === 0) return 'Semua Line'
  if (selectedLines.value.length === 1) {
    const lineId = parseInt(selectedLines.value[0])
    const line = lines.value.find(l => l.id === lineId)
    return line ? line.nama_line : '1 Line'
  }
  return `${selectedLines.value.length} Line terpilih`
})

// Methods
const getLineName = (lineId) => {
  const line = lines.value.find(l => l.id === lineId)
  return line ? line.nama_line : `Line ${lineId}`
}

const showNotification = (message, color = 'success') => {
  snackbarMessage.value = message
  snackbarColor.value = color
  snackbar.value = true
}

// Fungsi untuk toggle select all lines
const toggleSelectAllLines = () => {
  if (selectedLines.value.length === lines.value.length) {
    selectedLines.value = []
  } else {
    selectedLines.value = lines.value.map(line => line.id.toString())
  }
}

// Fungsi untuk toggle individual line
const toggleLine = (lineId) => {
  const stringId = lineId.toString()
  const index = selectedLines.value.indexOf(stringId)

  if (index === -1) {
    selectedLines.value.push(stringId)
  } else {
    selectedLines.value.splice(index, 1)
  }
}

// Fetch data dari API
const fetchProductionData = async () => {
  isLoading.value = true
  try {
    const params = {}
    if (dateFrom.value) params.start_date = dateFrom.value
    if (dateTo.value) params.end_date = dateTo.value

    const response = await productionService.getAllProductions(params)
    productionData.value = response.data
  } catch (error) {
    console.error('Error fetching production data:', error)
    showNotification('Gagal mengambil data produksi', 'error')
  } finally {
    isLoading.value = false
  }
}

const fetchLines = async () => {
  try {
    const response = await productionService.getAllLines()
    lines.value = response.data
  } catch (error) {
    console.error('Error fetching lines:', error)
    showNotification('Gagal mengambil data line', 'error')
  }
}

const openAddDialog = () => {
  dialogTitle.value = 'Tambah Data Produksi'
  formData.value = {
    line_id: '',
    tanggal: new Date().toISOString().split('T')[0],
    shift: 'Shift 1',
    target_qty: 0,
    actual_qty: 0,
    downtime: 0,
    operator_name: ''
  }
  editingItem.value = null
  showDialog.value = true
}

const openEditDialog = (item) => {
  dialogTitle.value = 'Edit Data Produksi'
  formData.value = { ...item }
  editingItem.value = item.id
  showDialog.value = true
}

const saveData = async () => {
  try {
    if (editingItem.value) {
      // Update data
      await productionService.updateProduction(editingItem.value, formData.value)
      showNotification('Data produksi berhasil diupdate')
    } else {
      // Tambah data baru
      await productionService.saveProduction(formData.value)
      showNotification('Data produksi berhasil ditambahkan')
    }

    // Refresh data
    await fetchProductionData()
    showDialog.value = false
    resetForm()
  } catch (error) {
    console.error('Error saving production data:', error)
    showNotification('Gagal menyimpan data produksi', 'error')
  }
}

const deleteData = async (id) => {
  if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) {
    return
  }

  try {
    await productionService.deleteProduction(id)
    showNotification('Data produksi berhasil dihapus', 'error')
    // Refresh data
    await fetchProductionData()
  } catch (error) {
    console.error('Error deleting production data:', error)
    showNotification('Gagal menghapus data produksi', 'error')
  }
}

const resetForm = () => {
  formData.value = {
    line_id: '',
    tanggal: new Date().toISOString().split('T')[0],
    shift: 'Shift 1',
    target_qty: 0,
    actual_qty: 0,
    downtime: 0,
    operator_name: ''
  }
  editingItem.value = null
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

const formatDisplayDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric'
  })
}

// Lifecycle hooks
onMounted(async () => {
  const today = new Date()
  dateFrom.value = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0]
  dateTo.value = today.toISOString().split('T')[0]

  await fetchLines()
  await fetchProductionData()
})

// Watch for filter changes
watch([dateFrom, dateTo], () => {
  if (dateFrom.value && dateTo.value) {
    fetchProductionData()
  }
})
</script>

<template>
  <div>
    <!-- Snackbar for notifications -->
    <VSnackbar v-model="snackbar" :timeout="3000" :color="snackbarColor" location="top end">
      {{ snackbarMessage }}
    </VSnackbar>

    <!-- Header with filters -->
    <VCard class="mb-0">
      <VCardText>
        <VRow>
          <VCol cols="12" md="3">
            <VTextField v-model="search" placeholder="Cari operator atau line..." prepend-inner-icon="bx-search"
              density="comfortable" clearable />
          </VCol>

          <VCol cols="12" md="3">
            <!-- Dropdown dengan Checkbox untuk Line -->
            <div class="position-relative">
              <VBtn :prepend-icon="showLineDropdown ? 'bx-chevron-up' : 'bx-chevron-down'" variant="outlined"
                @click="showLineDropdown = !showLineDropdown" class="w-100"
                :class="{ 'bg-primary text-white': selectedLines.length > 0 }">
                {{ lineDropdownLabel }}
              </VBtn>

              <!-- Dialog untuk dropdown line (menggunakan VDialog bukan VMenu) -->
              <VDialog v-model="showLineDropdown" width="300" scrim="transparent">
                <VCard>
                  <VCardText class="pa-2">
                    <!-- Select All -->
                    <div class="d-flex align-center pa-2 border-bottom">
                      <VCheckbox :model-value="selectedLines.length === lines.length && lines.length > 0"
                        @update:model-value="toggleSelectAllLines" density="compact" hide-details class="mr-2" />
                      <span class="text-body-2 font-weight-medium">Pilih Semua</span>
                    </div>

                    <!-- List Lines -->
                    <div class="line-list" style="max-height: 200px; overflow-y: auto;">
                      <div v-for="line in lines" :key="line.id" class="d-flex align-center pa-2 hover-bg"
                        @click="toggleLine(line.id)">
                        <VCheckbox :model-value="selectedLines.includes(line.id.toString())" density="compact"
                          hide-details class="mr-2" @click.stop @update:model-value="toggleLine(line.id)" />
                        <span class="text-body-2">{{ line.nama_line }}</span>
                      </div>
                    </div>

                    <!-- Actions -->
                    <div class="d-flex justify-space-between pa-2 border-top">
                      <VBtn size="small" variant="text" color="primary" @click="selectedLines = []">
                        Clear
                      </VBtn>
                      <VBtn size="small" variant="text" color="primary" @click="showLineDropdown = false">
                        Tutup
                      </VBtn>
                    </div>
                  </VCardText>
                </VCard>
              </VDialog>
            </div>
          </VCol>

          <VCol cols="6" md="2">
            <VTextField v-model="dateFrom" type="date" label="Dari Tanggal" density="comfortable"
              :placeholder="formatDisplayDate(dateFrom)" />
          </VCol>

          <VCol cols="6" md="2">
            <VTextField v-model="dateTo" type="date" label="Sampai Tanggal" density="comfortable"
              :placeholder="formatDisplayDate(dateTo)" />
          </VCol>

          <VCol cols="12" md="2" class="d-flex align-center">
            <VBtn color="primary" @click="openAddDialog" block>
              <VIcon icon="bx-plus" />
              <span class="d-none d-md-inline">Tambah</span>
            </VBtn>
          </VCol>
        </VRow>

        <!-- Info filter aktif -->
        <div v-if="selectedLines.length > 0 || search" class="mt-3">
          <VChip v-if="selectedLines.length > 0" color="primary" size="small" class="mr-2 mb-1" close
            @click:close="selectedLines = []">
            Line: {{selectedLines.map(id => {
              const line = lines.find(l => l.id.toString() === id)
              return line ? line.nama_line : id
            }).join(', ')}}
          </VChip>

          <VChip v-if="search" color="secondary" size="small" class="mr-2 mb-1" close @click:close="search = ''">
            Pencarian: {{ search }}
          </VChip>
        </div>
      </VCardText>
    </VCard>

    <!-- Production Table -->
    <VCard>
      <VCardText>
        <!-- Loading state -->
        <div v-if="isLoading" class="text-center py-4">
          <VProgressCircular indeterminate color="primary" />
          <div class="mt-2">Memuat data...</div>
        </div>

        <!-- Empty state -->
        <div v-else-if="productionData.length === 0" class="text-center py-4">
          <VIcon icon="bx-data" size="48" class="text-disabled mb-2" />
          <div class="text-h6 text-disabled">Tidak ada data produksi</div>
          <div class="text-caption text-disabled mt-1">
            <VBtn size="small" color="primary" @click="openAddDialog">
              Tambah data produksi pertama
            </VBtn>
          </div>
        </div>

        <!-- Table -->
        <VTable v-else height="calc(100vh - 350px)" fixed-header>
          <thead>
            <tr>
              <th class="text-uppercase">
                Tanggal
              </th>
              <th class="text-uppercase">
                Line
              </th>
              <th class="text-uppercase">
                Shift
              </th>
              <th class="text-uppercase text-end">
                Target
              </th>
              <th class="text-uppercase text-end">
                Aktual
              </th>
              <th class="text-uppercase text-end">
                Achievement
              </th>
              <th class="text-uppercase text-end">
                Downtime (jam)
              </th>
              <th class="text-uppercase">
                Operator
              </th>
              <th class="text-uppercase text-center">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in paginatedData" :key="item.id">
              <td>
                {{ formatDate(item.tanggal) }}
              </td>
              <td>
                <div>
                  <VIcon icon="bx-factory" size="16" class="mr-2 text-primary" />
                  <div>
                    <div class="font-weight-medium">{{ item.nama_line || getLineName(item.line_id) }}</div>
                  </div>
                </div>
              </td>
              <td>
                <VChip :color="item.shift === 'Shift 1' ? 'primary' : 'secondary'" size="small">
                  {{ item.shift }}
                </VChip>
              </td>
              <td class="text-end">
                <span class="font-weight-medium">{{ item.target_qty }}</span>
              </td>
              <td class="text-end">
                <span class="font-weight-medium">{{ item.actual_qty }}</span>
              </td>
              <td class="text-end">
                <VChip v-if="item.target_qty > 0"
                  :color="(item.actual_qty / item.target_qty) >= 1 ? 'success' : (item.actual_qty / item.target_qty) >= 0.8 ? 'warning' : 'error'"
                  size="small">
                  {{ ((item.actual_qty / item.target_qty) * 100).toFixed(1) }}%
                </VChip>
                <VChip v-else color="grey" size="small">
                  N/A
                </VChip>
              </td>
              <td class="text-end">
                <span :class="{ 'text-error': item.downtime > 2, 'text-warning': item.downtime > 1 }">
                  {{ item.downtime }}
                </span>
              </td>
              <td>
                <div class="d-flex align-center">
                  <VIcon icon="bx-user" size="16" class="mr-2" />
                  {{ item.operator_name }}
                </div>
              </td>
              <td class="text-center">
                <div class="d-flex justify-center">
                  <IconBtn @click="openEditDialog(item)" size="small">
                    <VIcon icon="bx-edit" />
                  </IconBtn>
                  <IconBtn @click="deleteData(item.id)" size="small" class="ml-1">
                    <VIcon icon="bx-trash" />
                  </IconBtn>
                </div>
              </td>
            </tr>
          </tbody>
        </VTable>
      </VCardText>

      <!-- Pagination -->
      <VCardText v-if="productionData.length > 0" class="d-flex justify-space-between align-center">
        <div class="d-flex align-center">
          <span class="text-sm text-disabled">
            Menampilkan {{ paginatedData.length }} dari {{ filteredData.length }} data
          </span>
          <VSelect v-model="itemsPerPage" :items="[5, 10, 20, 50, 100]" density="compact"
            style="width: 200px; margin-left: 16px;" label="Items per page" />
        </div>
        <VPagination v-model="currentPage" :length="totalPages" :total-visible="5" density="comfortable" />
      </VCardText>
    </VCard>

    <!-- Add/Edit Dialog -->
    <VDialog v-model="showDialog" max-width="600px">
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center">
          <span>{{ dialogTitle }}</span>
          <IconBtn @click="showDialog = false">
            <VIcon icon="bx-x" />
          </IconBtn>
        </VCardTitle>

        <VCardText>
          <VForm @submit.prevent="saveData">
            <VRow>
              <VCol cols="12" md="6">
                <VSelect v-model="formData.line_id" :items="lines" item-title="nama_line" item-value="id" label="Line"
                  required :rules="[v => !!v || 'Line harus diisi']" />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField v-model="formData.tanggal" type="date" label="Tanggal" required
                  :rules="[v => !!v || 'Tanggal harus diisi']" />
              </VCol>

              <VCol cols="12" md="6">
                <VSelect v-model="formData.shift" :items="shifts" item-title="text" item-value="value" label="Shift"
                  required :rules="[v => !!v || 'Shift harus diisi']" />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField v-model="formData.operator_name" label="Nama Operator" required
                  :rules="[v => !!v || 'Nama operator harus diisi']" />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField v-model.number="formData.target_qty" type="number" label="Target Quantity" required :rules="[
                  v => v !== null && v !== undefined || 'Target harus diisi',
                  v => v >= 0 || 'Target tidak boleh negatif'
                ]" min="0" />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField v-model.number="formData.actual_qty" type="number" label="Actual Quantity" required :rules="[
                  v => v !== null && v !== undefined || 'Actual harus diisi',
                  v => v >= 0 || 'Actual tidak boleh negatif'
                ]" min="0" />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField v-model.number="formData.downtime" type="number" label="Downtime (jam)" step="0.01" required
                  :rules="[
                    v => v !== null && v !== undefined || 'Downtime harus diisi',
                    v => v >= 0 || 'Downtime tidak boleh negatif'
                  ]" min="0" />
              </VCol>

              <VCol cols="12" class="d-flex justify-end gap-3 mt-4">
                <VBtn color="secondary" @click="showDialog = false">
                  Batal
                </VBtn>
                <VBtn color="primary" type="submit" :loading="isLoading">
                  Simpan
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>

<style scoped>
.text-end {
  text-align: right;
}

.text-center {
  text-align: center;
}

.hover-bg:hover {
  background-color: rgba(var(--v-theme-primary), 0.1);
  cursor: pointer;
}

.line-list::-webkit-scrollbar {
  width: 6px;
}

.line-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.line-list::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

.line-list::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.position-relative {
  position: relative;
}

/* Responsive adjustments */
@media (max-width: 960px) {
  .v-col-md-3 {
    flex: 0 0 50%;
    max-width: 50%;
  }

  .v-col-md-2 {
    flex: 0 0 33.333333%;
    max-width: 33.333333%;
  }

  .v-col-md-1 {
    flex: 0 0 16.666667%;
    max-width: 16.666667%;
  }
}

@media (max-width: 600px) {

  .v-col-md-3,
  .v-col-md-2,
  .v-col-md-1 {
    flex: 0 0 100%;
    max-width: 100%;
  }
}
</style>