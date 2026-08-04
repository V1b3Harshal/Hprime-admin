import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://api.hprime.xyz'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach Bearer Token dynamically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hp_admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
