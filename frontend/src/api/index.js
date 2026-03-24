import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || ''

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.hash = '#/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const login = (data) => api.post('/api/auth/login', data)

// Users (admin)
export const getUsers = () => api.get('/api/users/')
export const createUser = (data) => api.post('/api/users/', data)
export const deleteUser = (id) => api.delete(`/api/users/${id}`)

// Devices
export const getDevices = () => api.get('/api/devices/')
export const createDevice = (data) => api.post('/api/devices/', data)
export const deleteDevice = (id) => api.delete(`/api/devices/${id}`)

// MQTT Topics
export const getTopics = (deviceId) => api.get(`/api/mqtt/topics/${deviceId}`)
export const addTopic = (data) => api.post('/api/mqtt/topics', data)
export const deleteTopic = (id) => api.delete(`/api/mqtt/topics/${id}`)

// Device Config
export const getDeviceConfig = (deviceId) => api.get(`/api/mqtt/config/${deviceId}`)
export const addDeviceConfig = (data) => api.post('/api/mqtt/config', data)
export const deleteDeviceConfig = (id) => api.delete(`/api/mqtt/config/${id}`)

// MQTT Publish
export const publishMessage = (data) => api.post('/api/mqtt/publish', data)

// Device Data
export const getDeviceData = (deviceId, params) => api.get(`/api/data/${deviceId}`, { params })
export const getLatestData = (deviceId) => api.get(`/api/data/${deviceId}/latest`)

// Device Fields (configuration-driven)
export const getDeviceFields = (deviceId) => api.get(`/api/device-fields/${deviceId}`)
export const addDeviceField = (data) => api.post('/api/device-fields/', data)
export const deleteDeviceField = (id) => api.delete(`/api/device-fields/${id}`)

// OTA
export const checkOTA = () => api.get('/api/ota/check')
export const downloadOTA = () => api.get('/api/ota/download')

// System
export const triggerUpgrade = () => api.post('/api/system/upgrade')
export const getUpgradeStatus = () => api.get('/api/system/upgrade/status')
export const healthCheck = () => api.get('/api/health')

export default api
