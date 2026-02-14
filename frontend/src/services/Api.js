import axios from 'axios'

// Base URL untuk API CodeIgniter Anda
const API_BASE_URL = 'http://localhost/dashboard-welding/backend'

// Buat instance axios
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000
})

// Data dummy untuk development
const dummyData = {
  lines: [
    { id: 1, kode_line: 'WSS_ADM', nama_line: 'WSS ADM' },
    { id: 2, kode_line: 'SA_ADM', nama_line: 'S/A ADM' },
    { id: 3, kode_line: 'WSS_MKM', nama_line: 'WSS MKM' },
    { id: 4, kode_line: 'SA_HMMI', nama_line: 'S/A HMMI' }
  ],
  
  productions: [
    {
      id: 1,
      line_id: 1,
      tanggal: '2025-12-01',
      shift: 'Shift 1',
      target_qty: 200,
      actual_qty: 183,
      downtime: 0.10,
      operator_name: 'Eko',
      nama_line: 'WSS ADM',
      kode_line: 'WSS_ADM'
    },
    {
      id: 2,
      line_id: 1,
      tanggal: '2025-12-01',
      shift: 'Shift 2',
      target_qty: 200,
      actual_qty: 181,
      downtime: 1.60,
      operator_name: 'Budi',
      nama_line: 'WSS ADM',
      kode_line: 'WSS_ADM'
    },
    {
      id: 3,
      line_id: 2,
      tanggal: '2025-12-01',
      shift: 'Shift 1',
      target_qty: 200,
      actual_qty: 204,
      downtime: 1.70,
      operator_name: 'Arief',
      nama_line: 'S/A ADM',
      kode_line: 'SA_ADM'
    }
  ]
}

// Cek apakah backend tersedia
let isBackendAvailable = false

// Fungsi untuk cek koneksi backend
const checkBackendConnection = async () => {
  try {
    await apiClient.get('/api/lines', { timeout: 3000 })
    isBackendAvailable = true
    console.log('Backend API is available')
    return true
  } catch (error) {
    console.warn('Backend API is not available, using dummy data')
    isBackendAvailable = false
    return false
  }
}

// Service untuk API Production
const productionService = {
  // Cek koneksi backend
  async checkConnection() {
    return await checkBackendConnection()
  },

  // Ambil semua data produksi
  async getAllProductions(params = {}) {
    if (!isBackendAvailable) {
      console.log('Using dummy data for getAllProductions')
      await new Promise(resolve => setTimeout(resolve, 300))
      
      let filtered = [...dummyData.productions]
      
      if (params.start_date) {
        filtered = filtered.filter(item => 
          new Date(item.tanggal) >= new Date(params.start_date)
        )
      }
      
      if (params.end_date) {
        filtered = filtered.filter(item => 
          new Date(item.tanggal) <= new Date(params.end_date)
        )
      }
      
      return { data: filtered }
    }
    
    try {
      return await apiClient.get('/api/daily-production', { params })
    } catch (error) {
      console.error('Error fetching production data:', error)
      throw error
    }
  },

  // Ambil semua line
  async getAllLines() {
    if (!isBackendAvailable) {
      console.log('Using dummy data for getAllLines')
      await new Promise(resolve => setTimeout(resolve, 300))
      return { data: dummyData.lines }
    }
    
    try {
      return await apiClient.get('/api/lines')
    } catch (error) {
      console.error('Error fetching lines:', error)
      throw error
    }
  },

  // Simpan data produksi baru
  async saveProduction(data) {
    if (!isBackendAvailable) {
      console.log('Using dummy data for saveProduction:', data)
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const newId = dummyData.productions.length > 0 
        ? Math.max(...dummyData.productions.map(p => p.id)) + 1 
        : 1
        
      const newProduction = {
        ...data,
        id: newId,
        nama_line: dummyData.lines.find(l => l.id === data.line_id)?.nama_line || 'Unknown',
        kode_line: dummyData.lines.find(l => l.id === data.line_id)?.kode_line || 'Unknown'
      }
      
      dummyData.productions.unshift(newProduction)
      
      return {
        data: {
          success: true,
          message: 'Data produksi berhasil disimpan (dummy)',
          id: newId
        }
      }
    }
    
    try {
      // Konversi shift boolean ke format yang diharapkan backend
      const shiftValue = data.shift === 'Shift 1' ? 1 : 0
      
      const formattedData = {
        line_id: data.line_id,
        tanggal: data.tanggal,
        shift: shiftValue,
        target_qty: data.target_qty,
        actual_qty: data.actual_qty,
        downtime: data.downtime,
        operator_name: data.operator_name || 'System'
      }
      
      return await apiClient.post('/api/save-production', formattedData)
    } catch (error) {
      console.error('Error saving production data:', error)
      throw error
    }
  },

  // Update data produksi
  async updateProduction(id, data) {
    if (!isBackendAvailable) {
      console.log('Using dummy data for updateProduction:', id, data)
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const index = dummyData.productions.findIndex(p => p.id === id)
      if (index !== -1) {
        dummyData.productions[index] = { 
          ...data, 
          id,
          nama_line: dummyData.lines.find(l => l.id === data.line_id)?.nama_line || 'Unknown',
          kode_line: dummyData.lines.find(l => l.id === data.line_id)?.kode_line || 'Unknown'
        }
      }
      
      return {
        data: {
          success: true,
          message: 'Data produksi berhasil diupdate (dummy)'
        }
      }
    }
    
    try {
      const shiftValue = data.shift === 'Shift 1' ? 1 : 0
      
      const formattedData = {
        line_id: data.line_id,
        tanggal: data.tanggal,
        shift: shiftValue,
        target_qty: data.target_qty,
        actual_qty: data.actual_qty,
        downtime: data.downtime,
        operator_name: data.operator_name
      }
      
      return await apiClient.put(`/api/update-production/${id}`, formattedData)
    } catch (error) {
      console.error('Error updating production data:', error)
      throw error
    }
  },

  // Delete data produksi
  async deleteProduction(id) {
    if (!isBackendAvailable) {
      console.log('Using dummy data for deleteProduction:', id)
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const index = dummyData.productions.findIndex(p => p.id === id)
      if (index !== -1) {
        dummyData.productions.splice(index, 1)
      }
      
      return {
        data: {
          success: true,
          message: 'Data produksi berhasil dihapus (dummy)'
        }
      }
    }
    
    try {
      return await apiClient.delete(`/api/delete-production/${id}`)
    } catch (error) {
      console.error('Error deleting production data:', error)
      throw error
    }
  },

  async getAllParts() {
  if (!isBackendAvailable) {
    console.log('Using dummy data for getAllParts')
    await new Promise(resolve => setTimeout(resolve, 300))
    return { 
      data: dummyData.parts || [] 
    }
  }
  
  try {
    return await apiClient.get('/api/parts')
  } catch (error) {
    console.error('Error fetching parts:', error)
    throw error
  }
},

// Simpan data part baru
async savePart(data) {
  if (!isBackendAvailable) {
    console.log('Using dummy data for savePart:', data)
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const newId = dummyData.parts?.length > 0 
      ? Math.max(...dummyData.parts.map(p => p.id)) + 1 
      : 1
      
    const newPart = {
      ...data,
      id: newId,
      nama_line: dummyData.lines.find(l => l.id === data.line_id)?.nama_line || 'Unknown'
    }
    
    if (!dummyData.parts) dummyData.parts = []
    dummyData.parts.unshift(newPart)
    
    return {
      data: {
        success: true,
        message: 'Data part berhasil disimpan (dummy)',
        id: newId
      }
    }
  }
  
  try {
    return await apiClient.post('/api/save-part', data)
  } catch (error) {
    console.error('Error saving part data:', error)
    throw error
  }
},

// Update data part
async updatePart(id, data) {
  if (!isBackendAvailable) {
    console.log('Using dummy data for updatePart:', id, data)
    await new Promise(resolve => setTimeout(resolve, 500))
    
    if (dummyData.parts) {
      const index = dummyData.parts.findIndex(p => p.id === id)
      if (index !== -1) {
        dummyData.parts[index] = { 
          ...data, 
          id,
          nama_line: dummyData.lines.find(l => l.id === data.line_id)?.nama_line || 'Unknown'
        }
      }
    }
    
    return {
      data: {
        success: true,
        message: 'Data part berhasil diupdate (dummy)'
      }
    }
  }
  
  try {
    return await apiClient.put(`/api/update-part/${id}`, data)
  } catch (error) {
    console.error('Error updating part data:', error)
    throw error
  }
},

// Delete data part
async deletePart(id) {
  if (!isBackendAvailable) {
    console.log('Using dummy data for deletePart:', id)
    await new Promise(resolve => setTimeout(resolve, 500))
    
    if (dummyData.parts) {
      const index = dummyData.parts.findIndex(p => p.id === id)
      if (index !== -1) {
        dummyData.parts.splice(index, 1)
      }
    }
    
    return {
      data: {
        success: true,
        message: 'Data part berhasil dihapus (dummy)'
      }
    }
  }
  
  try {
    return await apiClient.delete(`/api/delete-part/${id}`)
  } catch (error) {
    console.error('Error deleting part data:', error)
    throw error
  }
}
}





// Cek koneksi saat service di-load
checkBackendConnection()

export default productionService