<script setup>
import { ref, onMounted, computed } from 'vue'
import productionService from '@/services/Api'

// Data untuk line
const lines = ref([])
const selectedLines = ref([])
const showLineDropdown = ref(false)

// Filter data
const search = ref('')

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
    part_no: '',
    line_id: '',
    packing_std: 20
})

// Data part numbers
const partData = ref([])
const isLoading = ref(false)

// Pagination
const itemsPerPage = ref(10)
const currentPage = ref(1)

// Computed properties
const filteredData = computed(() => {
    return partData.value.filter(item => {
        // Search untuk part number atau line
        const searchTerm = search.value.toLowerCase()
        const matchesSearch = !searchTerm ||
            item.part_no?.toLowerCase().includes(searchTerm) ||
            item.nama_line?.toLowerCase().includes(searchTerm)

        // Filter berdasarkan line yang dipilih
        const matchesLine = selectedLines.value.length === 0 ||
            selectedLines.value.includes(item.line_id.toString())

        return matchesSearch && matchesLine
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
const fetchPartData = async () => {
    isLoading.value = true
    try {
        // Note: Anda perlu menambahkan method getAllParts() di service API
        // Untuk sekarang kita gunakan dummy data
        const response = await productionService.getAllParts()
        partData.value = response.data || getDummyPartData()
    } catch (error) {
        console.error('Error fetching part data:', error)
        showNotification('Gagal mengambil data part number', 'error')
        // Fallback to dummy data
        partData.value = getDummyPartData()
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

// Dummy data untuk development
const getDummyPartData = () => {
    return [
        { id: 1, part_no: '64900-I7000', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 2, part_no: '66700-I7000', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 3, part_no: '65111-I7000', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 4, part_no: '65111-I7900', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 5, part_no: '65122-I7000', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 6, part_no: '65122-I7900', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 7, part_no: '65212-I7000', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 8, part_no: '65212-I7900', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 9, part_no: '65222-I7000', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 10, part_no: '65222-I7900', line_id: 4, packing_std: 20, nama_line: 'S/A HMMI' },
        { id: 11, part_no: 'SLC01', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 12, part_no: 'SLC02', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 13, part_no: 'SLC03', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 14, part_no: 'SLC04', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 15, part_no: 'SLC05', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 16, part_no: 'SLC06', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 17, part_no: 'SLC07', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 18, part_no: 'SLC08', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 19, part_no: 'SLC09', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 20, part_no: 'SLC10', line_id: 3, packing_std: 20, nama_line: 'WSS MKM' },
        { id: 21, part_no: '57110-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 22, part_no: '57120-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 23, part_no: '57130-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 24, part_no: '57140-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 25, part_no: '57150-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 26, part_no: '57160-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 27, part_no: '57170-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 28, part_no: '57180-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 29, part_no: '57190-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 30, part_no: '57200-BZ010', line_id: 1, packing_std: 20, nama_line: 'WSS ADM' },
        { id: 31, part_no: '61010-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' },
        { id: 32, part_no: '61020-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' },
        { id: 33, part_no: '61030-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' },
        { id: 34, part_no: '61040-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' },
        { id: 35, part_no: '61050-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' },
        { id: 36, part_no: '61060-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' },
        { id: 37, part_no: '61070-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' },
        { id: 38, part_no: '61080-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' },
        { id: 39, part_no: '61090-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' },
        { id: 40, part_no: '61100-BZ010', line_id: 2, packing_std: 20, nama_line: 'S/A ADM' }
    ]
}

const openAddDialog = () => {
    dialogTitle.value = 'Tambah Part Number'
    formData.value = {
        part_no: '',
        line_id: '',
        packing_std: 20
    }
    editingItem.value = null
    showDialog.value = true
}

const openEditDialog = (item) => {
    dialogTitle.value = 'Edit Part Number'
    formData.value = { ...item }
    editingItem.value = item.id
    showDialog.value = true
}

const saveData = async () => {
    try {
        // Note: Anda perlu menambahkan method savePart() dan updatePart() di service API
        if (editingItem.value) {
            // Update data
            // await productionService.updatePart(editingItem.value, formData.value)
            showNotification('Data part number berhasil diupdate')
        } else {
            // Tambah data baru
            // await productionService.savePart(formData.value)
            showNotification('Data part number berhasil ditambahkan')
        }

        // Refresh data
        await fetchPartData()
        showDialog.value = false
        resetForm()
    } catch (error) {
        console.error('Error saving part data:', error)
        showNotification('Gagal menyimpan data part number', 'error')
    }
}

const deleteData = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) {
        return
    }

    try {
        // Note: Anda perlu menambahkan method deletePart() di service API
        // await productionService.deletePart(id)
        showNotification('Data part number berhasil dihapus', 'error')
        // Refresh data
        await fetchPartData()
    } catch (error) {
        console.error('Error deleting part data:', error)
        showNotification('Gagal menghapus data part number', 'error')
    }
}

const resetForm = () => {
    formData.value = {
        part_no: '',
        line_id: '',
        packing_std: 20
    }
    editingItem.value = null
}

// Lifecycle hooks
onMounted(async () => {
    await fetchLines()
    await fetchPartData()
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
                    <VCol cols="12" md="6">
                        <VTextField v-model="search" placeholder="Cari part number atau line..."
                            prepend-inner-icon="bx-search" density="comfortable" clearable />
                    </VCol>

                    <VCol cols="12" md="4">
                        <!-- Dropdown dengan Checkbox untuk Line -->
                        <div class="position-relative">
                            <VBtn :prepend-icon="showLineDropdown ? 'bx-chevron-up' : 'bx-chevron-down'"
                                variant="outlined" @click="showLineDropdown = !showLineDropdown" class="w-100"
                                :class="{ 'bg-primary text-white': selectedLines.length > 0 }">
                                {{ lineDropdownLabel }}
                            </VBtn>

                            <!-- Dialog untuk dropdown line (menggunakan VDialog bukan VMenu) -->
                            <VDialog v-model="showLineDropdown" width="300" scrim="transparent">
                                <VCard>
                                    <VCardText class="pa-2">
                                        <!-- Select All -->
                                        <div class="d-flex align-center pa-2 border-bottom">
                                            <VCheckbox
                                                :model-value="selectedLines.length === lines.length && lines.length > 0"
                                                @update:model-value="toggleSelectAllLines" density="compact"
                                                hide-details class="mr-2" />
                                            <span class="text-body-2 font-weight-medium">Pilih Semua</span>
                                        </div>

                                        <!-- List Lines -->
                                        <div class="line-list" style="max-height: 200px; overflow-y: auto;">
                                            <div v-for="line in lines" :key="line.id"
                                                class="d-flex align-center pa-2 hover-bg" @click="toggleLine(line.id)">
                                                <VCheckbox :model-value="selectedLines.includes(line.id.toString())"
                                                    density="compact" hide-details class="mr-2" @click.stop
                                                    @update:model-value="toggleLine(line.id)" />
                                                <span class="text-body-2">{{ line.nama_line }}</span>
                                            </div>
                                        </div>

                                        <!-- Actions -->
                                        <div class="d-flex justify-space-between pa-2 border-top">
                                            <VBtn size="small" variant="text" color="primary"
                                                @click="selectedLines = []">
                                                Clear
                                            </VBtn>
                                            <VBtn size="small" variant="text" color="primary"
                                                @click="showLineDropdown = false">
                                                Tutup
                                            </VBtn>
                                        </div>
                                    </VCardText>
                                </VCard>
                            </VDialog>
                        </div>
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

                    <VChip v-if="search" color="secondary" size="small" class="mr-2 mb-1" close
                        @click:close="search = ''">
                        Pencarian: {{ search }}
                    </VChip>
                </div>
            </VCardText>
        </VCard>

        <!-- Part Table -->
        <VCard>
            <VCardText>
                <!-- Loading state -->
                <div v-if="isLoading" class="text-center py-4">
                    <VProgressCircular indeterminate color="primary" />
                    <div class="mt-2">Memuat data...</div>
                </div>

                <!-- Empty state -->
                <div v-else-if="partData.length === 0" class="text-center py-4">
                    <VIcon icon="bx-barcode" size="48" class="text-disabled mb-2" />
                    <div class="text-h6 text-disabled">Tidak ada data part number</div>
                    <div class="text-caption text-disabled mt-1">
                        <VBtn size="small" color="primary" @click="openAddDialog">
                            Tambah data part number pertama
                        </VBtn>
                    </div>
                </div>

                <!-- Table -->
                <VTable v-else height="calc(100vh - 350px)" fixed-header>
                    <thead>
                        <tr>
                            <th class="text-uppercase">
                                No
                            </th>
                            <th class="text-uppercase">
                                Part Number
                            </th>
                            <th class="text-uppercase">
                                Line
                            </th>
                            <th class="text-uppercase text-end">
                                Packing Standard
                            </th>
                            <th class="text-uppercase text-center">
                                Aksi
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="(item, index) in paginatedData" :key="item.id">
                            <td>
                                {{ (currentPage - 1) * itemsPerPage + index + 1 }}
                            </td>
                            <td>
                                <div class="d-flex align-center">
                                    <VIcon icon="bx-barcode" size="16" class="mr-2 text-primary" />
                                    <div>
                                        <div class="font-weight-medium">{{ item.part_no }}</div>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <div class="d-flex align-center">
                                    <VIcon icon="bx-factory" size="16" class="mr-2" />
                                    <div>
                                        <div class="font-weight-medium">{{ item.nama_line || getLineName(item.line_id)
                                            }}</div>
                                    </div>
                                </div>
                            </td>
                            <td class="text-end">
                                <VChip color="info" size="small">
                                    {{ item.packing_std }} pcs
                                </VChip>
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
            <VCardText v-if="partData.length > 0" class="d-flex justify-space-between align-center">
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
                                <VTextField v-model="formData.part_no" label="Part Number" required
                                    :rules="[v => !!v || 'Part number harus diisi']" />
                            </VCol>

                            <VCol cols="12" md="6">
                                <VSelect v-model="formData.line_id" :items="lines" item-title="nama_line"
                                    item-value="id" label="Line" required :rules="[v => !!v || 'Line harus diisi']" />
                            </VCol>

                            <VCol cols="12" md="12">
                                <VTextField v-model.number="formData.packing_std" type="number" label="Packing Standard"
                                    required :rules="[
                                        v => v !== null && v !== undefined || 'Packing standard harus diisi',
                                        v => v >= 1 || 'Packing standard minimal 1'
                                    ]" min="1" />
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
    .v-col-md-6 {
        flex: 0 0 50%;
        max-width: 50%;
    }

    .v-col-md-4 {
        flex: 0 0 50%;
        max-width: 50%;
    }

    .v-col-md-2 {
        flex: 0 0 100%;
        max-width: 100%;
        margin-top: 16px;
    }
}

@media (max-width: 600px) {

    .v-col-md-6,
    .v-col-md-4,
    .v-col-md-2 {
        flex: 0 0 100%;
        max-width: 100%;
    }
}
</style>