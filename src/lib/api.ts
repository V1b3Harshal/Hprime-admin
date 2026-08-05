import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : 'https://api.hprime.xyz')

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach Bearer Token dynamically (fallback to default admin secret key)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hp_admin_token') || '5ef0ad5c74b1c1a361c289ae1f71aa5ce3bf90b06b3effd9fb9cd13d636c9163'
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
