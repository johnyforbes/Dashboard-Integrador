/**
 * Servicio de autenticación con backend integrado
 * Maneja login, registro y gestión de sesiones
 */

import ApiService from './apiService';

class AuthService {
  constructor() {
    this.userKey = 'dashboard_current_user';
  }

  /**
   * Login del usuario con backend
   */
  async login(email, password) {
    try {
      // Llamar al endpoint de login del backend
      const response = await ApiService.post('/api/auth/login', {
        correo: email,
        contraseña: password
      });

      if (response.success) {
        const userData = response.data;
        
        // Mapear rol del backend al frontend
        const roleMap = {
          'Estudiante': 'estudiante',
          'Docente': 'profesor',
          'Administrador': 'admin',
          'Empresario': 'empresario',
          'Familiar': 'familiar'
        };

        // Crear objeto de usuario para el frontend
        const user = {
          id: userData.id,
          nombre: userData.nombre,
          email: userData.correo,
          rol: roleMap[userData.rol] || 'estudiante',
          rolBackend: userData.rol, // Guardar rol original del backend
          activo: true,
          // Información de materia (solo para docentes)
          materiaId: userData.materiaId || null,
          materiaNombre: userData.materiaNombre || null,
          // IDs específicos para consultas
          estudianteId: userData.estudianteId || null,
          docenteId: userData.docenteId || null
        };

        // Guardar en localStorage
        localStorage.setItem(this.userKey, JSON.stringify(user));

        return {
          success: true,
          user,
          message: userData.message || 'Login exitoso'
        };
      } else {
        return {
          success: false,
          message: response.error || 'Error en el login'
        };
      }
    } catch (error) {
      console.error('Error en login:', error);
      return {
        success: false,
        message: error.message || 'Error al conectar con el servidor'
      };
    }
  }

  /**
   * Verificar si un correo está disponible
   */
  async verificarCorreo(email) {
    try {
      const response = await ApiService.get(`/api/auth/verificar-correo?correo=${encodeURIComponent(email)}`);
      
      if (response.success && response.data.success) {
        return {
          disponible: true,
          message: 'Correo disponible'
        };
      } else {
        return {
          disponible: false,
          message: 'El correo ya está registrado'
        };
      }
    } catch {
      // Si hay error (404), el correo está disponible
      return {
        disponible: true,
        message: 'Correo disponible'
      };
    }
  }

  /**
   * Logout del usuario
   */
  logout() {
    try {
      localStorage.removeItem(this.userKey);
      return {
        success: true,
        message: 'Sesión cerrada exitosamente'
      };
    } catch {
      return {
        success: false,
        message: 'Error al cerrar sesión'
      };
    }
  }

  /**
   * Obtener usuario actual
   */
  getCurrentUser() {
    try {
      const userStr = localStorage.getItem(this.userKey);
      if (!userStr) return null;
      
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error obteniendo usuario:', error);
      return null;
    }
  }

  /**
   * Verificar si el usuario está autenticado
   */
  isAuthenticated() {
    const user = this.getCurrentUser();
    return user !== null && user.activo === true;
  }

  /**
   * Verificar si el usuario tiene un rol específico
   */
  hasRole(roles) {
    const user = this.getCurrentUser();
    if (!user) return false;

    if (Array.isArray(roles)) {
      return roles.includes(user.rol);
    }
    
    return user.rol === roles;
  }

  /**
   * Actualizar datos del usuario en localStorage
   */
  updateUser(userData) {
    try {
      const currentUser = this.getCurrentUser();
      if (!currentUser) {
        throw new Error('No hay usuario autenticado');
      }

      const updatedUser = {
        ...currentUser,
        ...userData
      };

      localStorage.setItem(this.userKey, JSON.stringify(updatedUser));
      
      return {
        success: true,
        user: updatedUser,
        message: 'Usuario actualizado'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  /**
   * Obtener información del usuario desde el backend
   */
  async fetchUserInfo(userId) {
    try {
      const response = await ApiService.get(`/api/auth/me?id=${userId}`);
      
      if (response.success) {
        const userData = response.data;
        
        // Mapear rol del backend al frontend
        const roleMap = {
          'Estudiante': 'estudiante',
          'Docente': 'profesor',
          'Administrador': 'admin'
        };

        const user = {
          id: userData.id,
          nombre: userData.nombre,
          email: userData.correo,
          rol: roleMap[userData.rol] || 'estudiante',
          rolBackend: userData.rol,
          activo: true
        };

        // Actualizar localStorage
        localStorage.setItem(this.userKey, JSON.stringify(user));

        return {
          success: true,
          user
        };
      } else {
        return {
          success: false,
          message: response.error
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }
}

export default new AuthService();
