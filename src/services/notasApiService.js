/**
 * Servicio de Notas - Integración con backend Spring Boot
 * Maneja operaciones CRUD de notas consumiendo endpoints /notas
 */

import ApiService from './apiService';

class NotasApiService {
  /**
   * Registrar una nueva nota
   * POST /notas/registrar
   */
  async registrarNota(notaData) {
    try {
      // Validar datos antes de enviar
      this.validarNota(notaData);
      
      // Formatear datos según NotaDTO del backend
      const dto = {
        valor: parseFloat(notaData.valor),
        tipo: notaData.tipo, // Parcial, Final, Seguimiento
        comentario: notaData.comentario || null,
        estudianteId: parseInt(notaData.estudianteId),
        materiaId: notaData.materiaId ? parseInt(notaData.materiaId) : null, // Opcional
        nombreMateria: notaData.nombreMateria || null, // Campo adicional para nombre de materia
        fecha: notaData.fecha || new Date().toISOString().split('T')[0] // LocalDate format YYYY-MM-DD
      };
      
      const result = await ApiService.post('/notas/registrar', dto);
      
      if (result.success) {
        return {
          success: true,
          data: result.data,
          message: 'Nota registrada exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al registrar la nota'
      };
    }
  }

  /**
   * Obtener notas de un estudiante
   * GET /notas/estudiante/{id}
   */
  async obtenerNotasPorEstudiante(estudianteId) {
    try {
      const result = await ApiService.get(`/notas/estudiante/${estudianteId}`);
      
      if (result.success) {
        return {
          success: true,
          data: result.data || [],
          message: 'Notas obtenidas exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error,
          data: []
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al obtener las notas',
        data: []
      };
    }
  }

  /**
   * Obtener una nota específica por ID
   * GET /notas/{id}
   */
  async obtenerNotaPorId(notaId) {
    try {
      const result = await ApiService.get(`/notas/${notaId}`);
      
      if (result.success) {
        return {
          success: true,
          data: result.data,
          message: 'Nota obtenida exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al obtener la nota'
      };
    }
  }

  /**
   * Actualizar una nota existente
   * PUT /notas/{id}
   */
  async actualizarNota(notaId, notaData) {
    try {
      this.validarNota(notaData);
      
      const dto = {
        valor: parseFloat(notaData.valor),
        tipo: notaData.tipo,
        comentario: notaData.comentario || null,
        estudianteId: parseInt(notaData.estudianteId),
        materiaId: notaData.materiaId ? parseInt(notaData.materiaId) : null, // Opcional
        nombreMateria: notaData.nombreMateria || null, // Campo adicional para nombre de materia
        fecha: notaData.fecha || new Date().toISOString().split('T')[0]
      };
      
      const result = await ApiService.put(`/notas/${notaId}`, dto);
      
      if (result.success) {
        return {
          success: true,
          data: result.data,
          message: 'Nota actualizada exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al actualizar la nota'
      };
    }
  }

  /**
   * Eliminar una nota
   * DELETE /notas/{id}
   */
  async eliminarNota(notaId) {
    try {
      const result = await ApiService.delete(`/notas/${notaId}`);
      
      if (result.success) {
        return {
          success: true,
          message: 'Nota eliminada exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al eliminar la nota'
      };
    }
  }

  /**
   * Obtener notas de un docente
   * GET /notas/docente/{id}
   */
  async obtenerNotasPorDocente(docenteId, filtros = {}) {
    try {
      let endpoint = `/notas/docente/${docenteId}`;
      const params = new URLSearchParams();
      
      if (filtros.materiaId) {
        params.append('materiaId', filtros.materiaId);
      }
      
      if (filtros.grupoId) {
        params.append('grupoId', filtros.grupoId);
      }
      
      if (params.toString()) {
        endpoint += `?${params.toString()}`;
      }
      
      const result = await ApiService.get(endpoint);
      
      if (result.success) {
        return {
          success: true,
          data: result.data || [],
          message: 'Notas obtenidas exitosamente'
        };
      } else {
        return {
          success: false,
          error: result.error,
          data: []
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Error al obtener las notas',
        data: []
      };
    }
  }

  /**
   * Validar estructura de datos de nota antes de enviar
   */
  validarNota(notaData) {
    if (!notaData.estudianteId) {
      throw new Error('El ID del estudiante es obligatorio');
    }
    
    // materiaId ya NO es obligatorio - se usa nombreMateria como alternativa
    
    if (!notaData.valor && notaData.valor !== 0) {
      throw new Error('El valor de la nota es obligatorio');
    }
    
    const valor = parseFloat(notaData.valor);
    if (isNaN(valor) || valor < 0 || valor > 5) {
      throw new Error('La nota debe estar entre 0.0 y 5.0');
    }
    
    if (!notaData.tipo) {
      throw new Error('El tipo de evaluación es obligatorio');
    }
    
    const tiposValidos = ['Parcial', 'Final', 'Seguimiento'];
    if (!tiposValidos.includes(notaData.tipo)) {
      throw new Error(`El tipo debe ser: ${tiposValidos.join(', ')}`);
    }
  }

  /**
   * Convertir nota de escala 0-100 a 0-5 (si es necesario)
   */
  convertirEscala(nota, escalaOrigen = 100) {
    if (escalaOrigen === 100) {
      return parseFloat((nota / 20).toFixed(2));
    }
    return parseFloat(nota);
  }

  /**
   * Obtener tipos de evaluación disponibles
   */
  getTiposEvaluacion() {
    return [
      { value: 'Parcial', label: 'Parcial' },
      { value: 'Final', label: 'Final' },
      { value: 'Seguimiento', label: 'Seguimiento' }
    ];
  }
}

export default new NotasApiService();
