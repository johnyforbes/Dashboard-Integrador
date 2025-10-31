/**
 * Servicio de Materias - Integración con backend Spring Boot
 * Maneja operaciones CRUD de materias
 */

import ApiService from './apiService';

class MateriasApiService {
  /**
   * Obtener lista de todas las materias
   * GET /materias
   */
  async obtenerMaterias() {
    try {
      const result = await ApiService.get('/materias');
      
      if (result.success) {
        return {
          success: true,
          data: result.data,
          message: 'Materias obtenidas exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error || 'Error al obtener materias'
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
   * Obtener una materia por ID
   * GET /materias/{id}
   */
  async obtenerMateria(id) {
    try {
      const result = await ApiService.get(`/materias/${id}`);
      
      if (result.success) {
        return {
          success: true,
          data: result.data,
          message: 'Materia obtenida exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error || 'Materia no encontrada'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al obtener materia'
      };
    }
  }
}

export default new MateriasApiService();
