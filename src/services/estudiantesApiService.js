/**
 * Servicio de Estudiantes - Integración con backend Spring Boot
 * Usado por docentes para gestionar y visualizar estudiantes
 */

import ApiService from './apiService';

class EstudiantesApiService {
  /**
   * Obtener lista de todos los estudiantes
   * GET /estudiantes
   */
  async obtenerEstudiantes() {
    try {
      const result = await ApiService.get('/estudiantes');
      
      if (result.success) {
        return {
          success: true,
          data: result.data,
          message: 'Estudiantes obtenidos exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error || 'Error al obtener estudiantes'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al conectar con el servidor'
      };
    }
  }

  /**
   * Obtener un estudiante por ID
   * GET /estudiantes/{id}
   */
  async obtenerEstudiante(id) {
    try {
      const result = await ApiService.get(`/estudiantes/${id}`);
      
      if (result.success) {
        return {
          success: true,
          data: result.data,
          message: 'Estudiante obtenido exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error || 'Estudiante no encontrado'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al obtener estudiante'
      };
    }
  }

  /**
   * Obtener resumen académico de un estudiante
   * GET /estudiantes/{id}/resumen-academico
   */
  async obtenerResumenAcademico(id) {
    try {
      const result = await ApiService.get(`/estudiantes/${id}/resumen-academico`);
      
      if (result.success) {
        return {
          success: true,
          data: result.data,
          message: 'Resumen académico obtenido exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error || 'Error al obtener resumen académico'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al obtener resumen académico'
      };
    }
  }
}

export default new EstudiantesApiService();
