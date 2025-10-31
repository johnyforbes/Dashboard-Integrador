/**
 * Servicio API centralizado para comunicación con el backend Spring Boot
 * Gestiona configuración de axios, interceptores y manejo de errores
 */

import axios from 'axios';

// Configuración base del API
const API_BASE_URL = 'http://localhost:8080';

// Crear instancia de axios con configuración por defecto
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Interceptor de request para agregar token y headers personalizados
apiClient.interceptors.request.use(
  (config) => {
    // Obtener usuario actual del localStorage
    const userStr = localStorage.getItem('dashboard_current_user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        
        // Mapear rol del frontend al backend
        const roleMap = {
          'estudiante': 'Estudiante',
          'profesor': 'Docente',
          'admin': 'Administrador'
        };
        
        const backendRole = roleMap[user.rol] || user.rol;
        config.headers['X-User-Role'] = backendRole;
        
        // Agregar ID de usuario como header adicional
        config.headers['X-User-Id'] = user.id;
      } catch (error) {
        console.error('Error parseando usuario:', error);
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de response para manejo de errores
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // El servidor respondió con un código de error
      const { status, data } = error.response;
      
      switch (status) {
        case 400:
          console.error('Error de validación:', data);
          break;
        case 401:
          console.error('No autorizado');
          // Limpiar sesión si es necesario
          break;
        case 403:
          console.error('Acceso denegado');
          break;
        case 404:
          console.error('Recurso no encontrado');
          break;
        case 500:
          console.error('Error interno del servidor');
          break;
        default:
          console.error('Error desconocido:', status);
      }
    } else if (error.request) {
      // La petición fue hecha pero no hubo respuesta
      console.error('No hay respuesta del servidor. Verifica que el backend esté corriendo en', API_BASE_URL);
    } else {
      // Algo sucedió al configurar la petición
      console.error('Error configurando petición:', error.message);
    }
    
    return Promise.reject(error);
  }
);

/**
 * Clase ApiService con métodos genéricos para CRUD
 */
class ApiService {
  /**
   * GET request
   */
  async get(endpoint, config = {}) {
    try {
      const response = await apiClient.get(endpoint, config);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * POST request
   */
  async post(endpoint, data, config = {}) {
    try {
      const response = await apiClient.post(endpoint, data, config);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * PUT request
   */
  async put(endpoint, data, config = {}) {
    try {
      const response = await apiClient.put(endpoint, data, config);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * DELETE request
   */
  async delete(endpoint, config = {}) {
    try {
      const response = await apiClient.delete(endpoint, config);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Manejo centralizado de errores
   */
  handleError(error) {
    let message = 'Error en la operación';
    
    if (error.response) {
      // Extraer mensaje de error del backend
      message = error.response.data?.message || 
                error.response.data || 
                `Error ${error.response.status}: ${error.response.statusText}`;
    } else if (error.request) {
      message = 'No se pudo conectar con el servidor. Verifica que el backend esté corriendo.';
    } else {
      message = error.message || 'Error desconocido';
    }
    
    return {
      success: false,
      error: message,
      errorDetails: error.response?.data
    };
  }

  /**
   * Verificar estado del servidor
   */
  async healthCheck() {
    try {
      const response = await apiClient.get('/actuator/health');
      return { success: true, status: 'online', data: response.data };
    } catch (error) {
      return { success: false, status: 'offline', error: error.message };
    }
  }
}

export default new ApiService();
export { API_BASE_URL, apiClient };
