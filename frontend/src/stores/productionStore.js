import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api/axios'

export const useProductionStore = defineStore('production', () => {
  const productionData = ref([])
  const weldingLines = ref([])
  const partNumbers = ref([])
  const loading = ref(false)

  // Fetch semua line welding
  const fetchWeldingLines = async () => {
    try {
      loading.value = true
      const response = await api.get('/api/welding-lines')
      weldingLines.value = response.data
    } catch (error) {
      console.error('Error fetching welding lines:', error)
    } finally {
      loading.value = false
    }
  }

  // Fetch part numbers berdasarkan line
  const fetchPartNumbersByLine = async (lineId) => {
    try {
      const response = await api.get(`/api/part-numbers/line/${lineId}`)
      partNumbers.value = response.data
      return response.data
    } catch (error) {
      console.error('Error fetching part numbers:', error)
      return []
    }
  }

  // Submit data produksi baru
  const submitProduction = async (productionData) => {
    try {
      const response = await api.post('/api/welding-productions', productionData)
      return { success: true, data: response.data }
    } catch (error) {
      console.error('Error submitting production:', error)
      return { success: false, error: error.response?.data?.message || 'Error submitting data' }
    }
  }

  // Get data produksi harian
  const fetchDailyProductions = async (date) => {
    try {
      const response = await api.get(`/api/welding-productions/date/${date}`)
      productionData.value = response.data
      return response.data
    } catch (error) {
      console.error('Error fetching daily productions:', error)
      return []
    }
  }

  return {
    productionData,
    weldingLines,
    partNumbers,
    loading,
    fetchWeldingLines,
    fetchPartNumbersByLine,
    submitProduction,
    fetchDailyProductions
  }
})