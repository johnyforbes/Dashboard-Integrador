/**
 * Servicio de Usuarios - Integración con backend Spring Boot
 * Maneja registro de estudiantes, docentes y operaciones de usuarios
 */

import ApiService from './apiService';

class UsuariosApiService {
  /**
   * Crear un estudiante
   * POST /api/usuarios/estudiante
   */
  async crearEstudiante(estudianteData) {
    try {
      this.validarEstudiante(estudianteData);
      
      // Formatear según CrearEstudianteDTO del backend
      const dto = {
        nombre: estudianteData.nombre,
        correo: estudianteData.correo,
        contraseña: estudianteData.contraseña,
        fechaNacimiento: estudianteData.fechaNacimiento, // YYYY-MM-DD
        grupoId: estudianteData.grupoId ? parseInt(estudianteData.grupoId) : null
      };
      
      const result = await ApiService.post('/api/usuarios/estudiante', dto);
      
      if (result.success) {
        // El backend ahora devuelve LoginResponseDTO con success: true
        return {
          success: true,
          data: result.data,
          message: result.data.message || 'Estudiante creado exitosamente'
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
        error: error.message || 'Error al crear el estudiante'
      };
    }
  }

  /**
   * Crear un docente
   * POST /api/usuarios/docente
   */
  async crearDocente(docenteData) {
    try {
      this.validarDocente(docenteData);
      
      // Formatear según CrearDocenteDTO del backend
      const dto = {
        nombre: docenteData.nombre,
        correo: docenteData.correo,
        contraseña: docenteData.contraseña,
        especialidad: docenteData.especialidad, // Enum: DESARROLLO_BACKEND, etc.
        nivelAcademico: docenteData.nivelAcademico, // Enum: LICENCIATURA, MAESTRIA, etc.
        departamento: docenteData.departamento, // Enum: INGENIERIA_SOFTWARE, etc.
        materiaId: docenteData.materiaId ? parseInt(docenteData.materiaId) : null // Materia opcional
      };
      
      const result = await ApiService.post('/api/usuarios/docente', dto);
      
      if (result.success) {
        // El backend ahora devuelve LoginResponseDTO con success: true
        return {
          success: true,
          data: result.data,
          message: result.data.message || 'Docente creado exitosamente'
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
        error: error.message || 'Error al crear el docente'
      };
    }
  }

  /**
   * Obtener usuario por ID
   * GET /api/usuarios/{id}
   */
  async obtenerUsuario(usuarioId) {
    try {
      const result = await ApiService.get(`/api/usuarios/${usuarioId}`);
      
      if (result.success) {
        return {
          success: true,
          data: result.data,
          message: 'Usuario obtenido exitosamente'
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
        error: error.message || 'Error al obtener el usuario'
      };
    }
  }

  /**
   * Login de usuario (simulado - pendiente de implementar en backend)
   */
  async login() {
    // Nota: El backend no tiene endpoint de login implementado
    // Esta es una implementación temporal
    // Por ahora, retornamos un error indicando que debe implementarse
    return {
      success: false,
      error: 'El endpoint de login no está implementado en el backend. Se requiere implementar /api/auth/login'
    };
    
    // Implementación futura cuando el backend tenga el endpoint:
    /*
    const result = await ApiService.post('/api/auth/login', {
      correo,
      contraseña
    });
    
    if (result.success) {
      return {
        success: true,
        data: result.data,
        message: 'Login exitoso'
      };
    } else {
      return {
        success: false,
        error: result.error
      };
    }
    */
  }

  /**
   * Validar datos de estudiante
   */
  validarEstudiante(data) {
    if (!data.nombre || data.nombre.trim() === '') {
      throw new Error('El nombre es obligatorio');
    }
    
    if (!data.correo || !this.validarEmail(data.correo)) {
      throw new Error('El correo electrónico es inválido');
    }
    
    if (!data.contraseña || data.contraseña.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres');
    }
    
    if (!data.fechaNacimiento) {
      throw new Error('La fecha de nacimiento es obligatoria');
    }
  }

  /**
   * Validar datos de docente
   */
  validarDocente(data) {
    if (!data.nombre || data.nombre.trim() === '') {
      throw new Error('El nombre es obligatorio');
    }
    
    if (!data.correo || !this.validarEmail(data.correo)) {
      throw new Error('El correo electrónico es inválido');
    }
    
    if (!data.contraseña || data.contraseña.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres');
    }
    
    if (!data.especialidad) {
      throw new Error('La especialidad es obligatoria');
    }
    
    if (!data.nivelAcademico) {
      throw new Error('El nivel académico es obligatorio');
    }
    
    if (!data.departamento) {
      throw new Error('El departamento es obligatorio');
    }
  }

  /**
   * Validar formato de email
   */
  validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  /**
   * Obtener especialidades disponibles
   */
  getEspecialidades() {
    return [
      { value: 'DESARROLLO_BACKEND', label: 'Desarrollo Backend' },
      { value: 'DESARROLLO_FRONTEND', label: 'Desarrollo Frontend' },
      { value: 'ARQUITECTURA_SOFTWARE', label: 'Arquitectura de Software' },
      { value: 'INGENIERIA_DATOS', label: 'Ingeniería de Datos' },
      { value: 'CIENCIA_DATOS', label: 'Ciencia de Datos' },
      { value: 'SEGURIDAD_INFORMATICA', label: 'Seguridad Informática' },
      { value: 'DEVOPS', label: 'DevOps' },
      { value: 'QA_AUTOMATIZADO', label: 'QA Automatizado' },
      { value: 'QA_MANUAL', label: 'QA Manual' },
      { value: 'ADMINISTRACION_BD', label: 'Administración de BD' },
      { value: 'ANALISIS_NEGOCIOS', label: 'Análisis de Negocios' },
      { value: 'GESTION_PROYECTOS', label: 'Gestión de Proyectos' },
      { value: 'INTELIGENCIA_ARTIFICIAL', label: 'Inteligencia Artificial' },
      { value: 'MACHINE_LEARNING', label: 'Machine Learning' },
      { value: 'CLOUD_COMPUTING', label: 'Cloud Computing' },
      { value: 'INTERNET_DE_LAS_COSAS', label: 'Internet de las Cosas' },
      { value: 'REALIDAD_VIRTUAL', label: 'Realidad Virtual' },
      { value: 'DESARROLLO_MOVIL', label: 'Desarrollo Móvil' },
      { value: 'INTEGRACION_APIS', label: 'Integración de APIs' },
      { value: 'SOPORTE_TECNICO', label: 'Soporte Técnico' }
    ];
  }

  /**
   * Obtener niveles académicos disponibles
   */
  getNivelesAcademicos() {
    return [
      { value: 'TECNICO', label: 'Técnico' },
      { value: 'TECNOLOGO', label: 'Tecnólogo' },
      { value: 'PREGRADO', label: 'Pregrado' },
      { value: 'ESPECIALIZACION', label: 'Especialización' },
      { value: 'MAESTRIA', label: 'Maestría' },
      { value: 'DOCTORADO', label: 'Doctorado' },
      { value: 'POSTDOCTORADO', label: 'Postdoctorado' }
    ];
  }

  /**
   * Obtener departamentos disponibles (Departamentos geográficos de Colombia)
   */
  getDepartamentos() {
    return [
      { value: 'Antioquia', label: 'Antioquia' },
      { value: 'Choco', label: 'Chocó' }
    ];
  }
}

export default new UsuariosApiService();
