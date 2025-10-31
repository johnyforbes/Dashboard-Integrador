import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { UserPlus, GraduationCap, User, Mail, Lock, Calendar, Building, Award, BookOpen } from 'lucide-react';
import UsuariosApiService from '../services/usuariosApiService';
import MateriasApiService from '../services/materiasApiService';
import LoadingSpinner from '../components/LoadingSpinner';

const RegistroUsuarios = () => {
  const [tipoUsuario, setTipoUsuario] = useState('estudiante');
  const [loading, setLoading] = useState(false);
  const [materias, setMaterias] = useState([]);
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  // Cargar materias disponibles al montar el componente
  useEffect(() => {
    const cargarMaterias = async () => {
      try {
        const response = await MateriasApiService.obtenerMaterias();
        if (response.success) {
          setMaterias(response.data);
        } else {
          console.error('Error cargando materias:', response.error);
          toast.warning('No se pudieron cargar las materias disponibles');
        }
      } catch (error) {
        console.error('Error al cargar materias:', error);
      }
    };
    
    cargarMaterias();
  }, []);

  const onSubmit = async (data) => {
    console.log('🚀 onSubmit EJECUTADO - Inicio del proceso de registro');
    console.log('📝 Datos recibidos del formulario:', data);
    console.log('👤 Tipo de usuario seleccionado:', tipoUsuario);
    
    try {
      setLoading(true);
      let response;

      console.log('📝 Datos del formulario:', data);
      console.log('👤 Tipo de usuario:', tipoUsuario);

      if (tipoUsuario === 'estudiante') {
        const estudianteData = {
          nombre: data.nombre,
          correo: data.correo,
          contraseña: data.contraseña,
          fechaNacimiento: data.fechaNacimiento,
          grupoId: data.grupoId ? parseInt(data.grupoId) : null
        };
        console.log('🎓 Enviando estudiante:', estudianteData);
        response = await UsuariosApiService.crearEstudiante(estudianteData);
      } else if (tipoUsuario === 'docente') {
        const docenteData = {
          nombre: data.nombre,
          correo: data.correo,
          contraseña: data.contraseña,
          especialidad: data.especialidad,
          nivelAcademico: data.nivelAcademico,
          departamento: data.departamento,
          materiaId: data.materiaId ? parseInt(data.materiaId) : null
        };
        console.log('👨‍🏫 Enviando docente:', docenteData);
        response = await UsuariosApiService.crearDocente(docenteData);
      }

      console.log('✅ Respuesta del servidor:', response);

      if (response.success) {
        const successMessage = response.message || 'Usuario registrado exitosamente';
        toast.success(successMessage, {
          autoClose: 1500,
          onClose: () => navigate('/login')
        });
        reset();
      } else {
        console.error('❌ Error del servidor:', response.error);
        toast.error(response.error || 'Error al registrar usuario');
      }
    } catch (error) {
      console.error('❌ Error al registrar usuario:', error);
      toast.error('Error al registrar usuario: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTipoChange = (tipo) => {
    setTipoUsuario(tipo);
    reset();
  };

  if (loading) return <LoadingSpinner text="Registrando usuario..." />;

  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">
          <UserPlus className="me-2" size={24} />
          Registro de Usuarios
        </h1>
      </div>

      {/* Selector de tipo de usuario */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow">
            <div className="card-body">
              <div className="btn-group w-100" role="group">
                <button
                  type="button"
                  className={`btn ${tipoUsuario === 'estudiante' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => handleTipoChange('estudiante')}
                >
                  <GraduationCap size={18} className="me-2" />
                  Registrar Estudiante
                </button>
                <button
                  type="button"
                  className={`btn ${tipoUsuario === 'docente' ? 'btn-success' : 'btn-outline-success'}`}
                  onClick={() => handleTipoChange('docente')}
                >
                  <Award size={18} className="me-2" />
                  Registrar Docente
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Formulario */}
      <div className="row">
        <div className="col-lg-8 offset-lg-2">
          <div className="card shadow">
            <div className="card-header py-3">
              <h6 className="m-0 font-weight-bold text-primary">
                {tipoUsuario === 'estudiante' ? 'Datos del Estudiante' : 'Datos del Docente'}
              </h6>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* Campos comunes */}
                <div className="mb-3">
                  <label className="form-label">
                    <User size={16} className="me-2" />
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.nombre ? 'is-invalid' : ''}`}
                    placeholder="Ej: Juan Pérez García"
                    {...register('nombre', {
                      required: 'El nombre es obligatorio',
                      minLength: {
                        value: 3,
                        message: 'El nombre debe tener al menos 3 caracteres'
                      }
                    })}
                  />
                  {errors.nombre && (
                    <div className="invalid-feedback">{errors.nombre.message}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    <Mail size={16} className="me-2" />
                    Correo Electrónico *
                  </label>
                  <input
                    type="email"
                    className={`form-control ${errors.correo ? 'is-invalid' : ''}`}
                    placeholder="ejemplo@correo.com"
                    {...register('correo', {
                      required: 'El correo es obligatorio',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Formato de correo inválido'
                      }
                    })}
                  />
                  {errors.correo && (
                    <div className="invalid-feedback">{errors.correo.message}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    <Lock size={16} className="me-2" />
                    Contraseña *
                  </label>
                  <input
                    type="password"
                    className={`form-control ${errors.contraseña ? 'is-invalid' : ''}`}
                    placeholder="Mínimo 6 caracteres"
                    {...register('contraseña', {
                      required: 'La contraseña es obligatoria',
                      minLength: {
                        value: 6,
                        message: 'La contraseña debe tener al menos 6 caracteres'
                      }
                    })}
                  />
                  {errors.contraseña && (
                    <div className="invalid-feedback">{errors.contraseña.message}</div>
                  )}
                </div>

                {/* Campos específicos de Estudiante */}
                {tipoUsuario === 'estudiante' && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">
                        <Calendar size={16} className="me-2" />
                        Fecha de Nacimiento *
                      </label>
                      <input
                        type="date"
                        className={`form-control ${errors.fechaNacimiento ? 'is-invalid' : ''}`}
                        {...register('fechaNacimiento', {
                          required: 'La fecha de nacimiento es obligatoria'
                        })}
                      />
                      {errors.fechaNacimiento && (
                        <div className="invalid-feedback">{errors.fechaNacimiento.message}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label">
                        <Building size={16} className="me-2" />
                        ID del Grupo (Opcional)
                      </label>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="Ej: 1"
                        {...register('grupoId')}
                      />
                      <small className="text-muted">
                        Deja vacío si no pertenece a ningún grupo
                      </small>
                    </div>
                  </>
                )}

                {/* Campos específicos de Docente */}
                {tipoUsuario === 'docente' && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">
                        <Award size={16} className="me-2" />
                        Especialidad *
                      </label>
                      <select
                        className={`form-control ${errors.especialidad ? 'is-invalid' : ''}`}
                        {...register('especialidad', {
                          required: 'La especialidad es obligatoria'
                        })}
                      >
                        <option value="">Seleccionar especialidad</option>
                        {UsuariosApiService.getEspecialidades().map(esp => (
                          <option key={esp.value} value={esp.value}>
                            {esp.label}
                          </option>
                        ))}
                      </select>
                      {errors.especialidad && (
                        <div className="invalid-feedback">{errors.especialidad.message}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label">
                        <GraduationCap size={16} className="me-2" />
                        Nivel Académico *
                      </label>
                      <select
                        className={`form-control ${errors.nivelAcademico ? 'is-invalid' : ''}`}
                        {...register('nivelAcademico', {
                          required: 'El nivel académico es obligatorio'
                        })}
                      >
                        <option value="">Seleccionar nivel académico</option>
                        {UsuariosApiService.getNivelesAcademicos().map(nivel => (
                          <option key={nivel.value} value={nivel.value}>
                            {nivel.label}
                          </option>
                        ))}
                      </select>
                      {errors.nivelAcademico && (
                        <div className="invalid-feedback">{errors.nivelAcademico.message}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label">
                        <Building size={16} className="me-2" />
                        Departamento *
                      </label>
                      <select
                        className={`form-control ${errors.departamento ? 'is-invalid' : ''}`}
                        {...register('departamento', {
                          required: 'El departamento es obligatorio'
                        })}
                      >
                        <option value="">Seleccionar departamento</option>
                        {UsuariosApiService.getDepartamentos().map(dept => (
                          <option key={dept.value} value={dept.value}>
                            {dept.label}
                          </option>
                        ))}
                      </select>
                      {errors.departamento && (
                        <div className="invalid-feedback">{errors.departamento.message}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label">
                        <BookOpen size={16} className="me-2" />
                        Materia que Imparte (Opcional)
                      </label>
                      <select
                        className="form-control"
                        {...register('materiaId')}
                      >
                        <option value="">Sin materia asignada</option>
                        {materias.map(materia => (
                          <option key={materia.id} value={materia.id}>
                            {materia.nombre} ({materia.codigo})
                          </option>
                        ))}
                      </select>
                      <small className="text-muted">
                        Opcional: Selecciona la materia que impartirás. Se asignará automáticamente a las notas que crees.
                      </small>
                    </div>
                  </>
                )}

                {/* Botones */}
                <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => reset()}
                  >
                    Limpiar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <UserPlus size={16} className="me-2" />
                    Registrar {tipoUsuario === 'estudiante' ? 'Estudiante' : 'Docente'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Información adicional */}
          <div className="card shadow mt-4">
            <div className="card-header py-3 bg-info text-white">
              <h6 className="m-0 font-weight-bold">ℹ️ Información Importante</h6>
            </div>
            <div className="card-body">
              <ul className="mb-0">
                <li>Los campos marcados con * son obligatorios</li>
                <li>El correo electrónico debe ser único en el sistema</li>
                <li>La contraseña debe tener al menos 6 caracteres</li>
                {tipoUsuario === 'estudiante' ? (
                  <>
                    <li>El estudiante podrá visualizar sus propias notas</li>
                    <li>El ID del grupo es opcional y se puede asignar después</li>
                  </>
                ) : (
                  <>
                    <li>El docente podrá gestionar notas de sus estudiantes</li>
                    <li>Selecciona cuidadosamente la especialidad y departamento</li>
                    <li>La materia que selecciones será asignada automáticamente a todas las notas que registres</li>
                    <li>Esto asegura consistencia y ahorra tiempo al crear notas</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistroUsuarios;
