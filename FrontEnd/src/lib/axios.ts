import axios, { type AxiosError } from 'axios'
import toast from 'react-hot-toast'

interface ApiErrorBody {
  error?: string
}

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'X-Api-Key': import.meta.env.VITE_API_KEY,  // ← adicionar
  },
})

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    console.error(error)

    if (!error.response) {
      toast.error('Erro de conexão. Verifique se a API está rodando.')
      return Promise.reject(error)
    }

    const { status, data } = error.response

    if (status === 401) {                          // ← adicionar
      toast.error('API Key ausente ou inválida.')  // ← adicionar
      return Promise.reject(error)                 // ← adicionar
    }                                              // ← adicionar

    if (status === 415) {
      toast.error('Formato de arquivo não suportado. Use PDF, PNG ou JPG.')
      return Promise.reject(error)
    }

    if (status === 500) {
      toast.error('Erro interno. Tente novamente.')
      return Promise.reject(error)
    }

    if (status === 400 || status === 404) {
      toast.error(data?.error ?? 'Requisição inválida.')
      return Promise.reject(error)
    }

    toast.error(data?.error ?? 'Ocorreu um erro inesperado.')
    return Promise.reject(error)
  }
)

export default axiosInstance