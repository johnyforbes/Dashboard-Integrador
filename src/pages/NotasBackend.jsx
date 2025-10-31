import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  GraduationCap, 
  User, 
  BookOpen,
  Calendar,
  TrendingUp,
  Award
} from 'lucide-react';
import NotasApiService from '../services/notasApiService';
import UsuariosApiService from '../services/usuariosApiService';
import EstudiantesApiService from '../services/estudiantesApiService';
import MateriasApiService from '../services/materiasApiService';
import { useAuth } from '../context/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

const Notas = () => {
  const [notas, setNotas] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [filteredNotas, setFilteredNotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingNota, setEditingNota] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMateria, setFilterMateria] = useState('');
  const [filterEstudiante, setFilterEstudiante] = useState('');
  const [filterTipo, setFilterTipo] = useState('');
  
  const { usuario, hasRole } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  // Obtener nombre del estudiante
  const getEstudianteNombre = useCallback((estudianteId) => {
    const estudiante = estudiantes.find(e => e.id === estudianteId);
    return estudiante ? estudiante.usuario?.nombre || 'Estudiante no encontrado' : 'Estudiante no encontrado';
  }, [estudiantes]);

  // Obtener nombre de materia (ahora se guarda como texto directamente)
  const getMateriaNombre = useCallback((nota) => {
    // Si la nota tiene nombreMateria, usarlo directamente
    if (nota.nombreMateria) {
      return nota.nombreMateria;
    }
    // Si tiene materiaId (notas antiguas), buscar en el array
    if (nota.materiaId) {
      const materia = materias.find(m => m.id === nota.materiaId);
      return materia ? materia.nombre : 'Materia no encontrada';
    }
    return 'Sin materia';
  }, [materias]);

  // Cargar datos desde el backend
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Cargar notas según el rol
      let notasData = [];
      if (usuario.rol === 'estudiante') {
        // Estudiante solo ve sus propias notas
        // Usar estudianteId en lugar de usuario.id
        const estudianteId = usuario.estudianteId || usuario.id;
        const response = await NotasApiService.obtenerNotasPorEstudiante(estudianteId);
        if (response.success) {
          notasData = response.data;
        } else {
          toast.error(response.error);
        }
      } else if (usuario.rol === 'profesor') {
        // Docente ve las notas que ha asignado
        const response = await NotasApiService.obtenerNotasPorDocente(usuario.id);
        if (response.success) {
          notasData = response.data;
        } else {
          toast.warning('No se pudieron cargar las notas del docente. Mostrando lista vacía.');
        }
      } else {
        // Admin - Pendiente de implementar endpoint en backend
        toast.warning('La visualización de todas las notas para admin está pendiente de implementar en el backend');
      }
      
      setNotas(notasData);
      
      // Cargar estudiantes desde el backend
      const estudiantesResponse = await EstudiantesApiService.obtenerEstudiantes();
      if (estudiantesResponse.success) {
        // Transformar datos para que coincidan con la estructura esperada
        const estudiantesTransformados = estudiantesResponse.data.map(e => ({
          id: e.id,
          usuario: {
            id: e.usuarioId,
            nombre: e.nombre,
            correo: e.correo
          },
          promedio: e.promedio,
          grupoNombre: e.grupoNombre
        }));
        setEstudiantes(estudiantesTransformados);
      } else {
        toast.warning('No se pudieron cargar los estudiantes');
        setEstudiantes([]);
      }
      
      // Cargar materias desde el backend
      console.log('🔵 Intentando cargar materias desde el backend...');
      const materiasResponse = await MateriasApiService.obtenerMaterias();
      console.log('📦 Respuesta de materias:', materiasResponse);
      
      if (materiasResponse.success) {
        console.log('✅ Materias cargadas:', materiasResponse.data);
        setMaterias(materiasResponse.data);
      } else {
        console.error('❌ Error cargando materias:', materiasResponse.error);
        toast.warning('No se pudieron cargar las materias: ' + materiasResponse.error);
        setMaterias([]);
      }
      
    } catch (error) {
      console.error('Error cargando datos:', error);
      toast.error('Error cargando datos: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, [usuario.rol, usuario.id, usuario.estudianteId]);

  // Filtrar notas
  const filterNotas = useCallback(() => {
    let filtered = notas;

    if (searchTerm) {
      filtered = filtered.filter(nota => {
        const estudiante = getEstudianteNombre(nota.estudianteId);
        const materia = getMateriaNombre(nota);
        return estudiante.toLowerCase().includes(searchTerm.toLowerCase()) ||
               materia.toLowerCase().includes(searchTerm.toLowerCase()) ||
               nota.comentario?.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }

    if (filterMateria) {
      filtered = filtered.filter(nota => {
        const materiaNombre = getMateriaNombre(nota);
        return materiaNombre.toLowerCase().includes(filterMateria.toLowerCase());
      });
    }

    if (filterEstudiante) {
      filtered = filtered.filter(nota => nota.estudianteId === parseInt(filterEstudiante));
    }

    if (filterTipo) {
      filtered = filtered.filter(nota => nota.tipo === filterTipo);
    }

    setFilteredNotas(filtered);
  }, [notas, searchTerm, filterMateria, filterEstudiante, filterTipo, getEstudianteNombre, getMateriaNombre]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    filterNotas();
  }, [filterNotas]);

  const handleOpenModal = (nota = null) => {
    setEditingNota(nota);
    if (nota) {
      reset({
        estudianteId: nota.estudianteId,
        nombreMateria: nota.nombreMateria || '',
        valor: nota.valor,
        tipo: nota.tipo,
        comentario: nota.comentario,
        fecha: nota.fecha
      });
    } else {
      reset({
        tipo: 'Parcial',
        valor: '',
        nombreMateria: '',
        fecha: new Date().toISOString().split('T')[0]
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingNota(null);
    reset();
  };

  const onSubmit = async (data) => {
    try {
      // Si el docente tiene materia asignada, usar esa; si no, usar el campo manual
      const materiaNombre = usuario.materiaNombre || data.nombreMateria?.trim() || 'Sin materia';
      
      const notaData = {
        estudianteId: parseInt(data.estudianteId),
        nombreMateria: materiaNombre, // Usar la materia del docente o la escrita manualmente
        valor: parseFloat(data.valor),
        tipo: data.tipo,
        comentario: data.comentario || null,
        fecha: data.fecha
      };

      let response;
      if (editingNota) {
        response = await NotasApiService.actualizarNota(editingNota.id, notaData);
        if (response.success) {
          setNotas(prev => prev.map(n => n.id === editingNota.id ? response.data : n));
          toast.success('Nota actualizada exitosamente');
        } else {
          toast.error(response.error);
          return;
        }
      } else {
        response = await NotasApiService.registrarNota(notaData);
        if (response.success) {
          setNotas(prev => [...prev, response.data]);
          toast.success('Nota creada exitosamente');
        } else {
          toast.error(response.error);
          return;
        }
      }
      handleCloseModal();
    } catch (error) {
      toast.error('Error guardando la nota: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta nota?')) {
      try {
        const response = await NotasApiService.eliminarNota(id);
        if (response.success) {
          setNotas(prev => prev.filter(n => n.id !== id));
          toast.success('Nota eliminada exitosamente');
        } else {
          toast.error(response.error);
        }
      } catch (error) {
        toast.error('Error eliminando la nota: ' + error.message);
      }
    }
  };

  // Obtener color según la nota (escala 0-5)
  const getNotaColor = (valor) => {
    if (valor >= 4.5) return 'success';
    if (valor >= 4.0) return 'info';
    if (valor >= 3.0) return 'warning';
    return 'danger';
  };

  // Calcular promedio
  const getPromedio = () => {
    if (filteredNotas.length === 0) return '0.0';
    const suma = filteredNotas.reduce((acc, nota) => acc + nota.valor, 0);
    return (suma / filteredNotas.length).toFixed(2);
  };

  // Obtener tipos de evaluación únicos
  const getTipos = () => {
    return [...new Set(notas.map(nota => nota.tipo))];
  };

  if (loading) return <LoadingSpinner text="Cargando notas..." />;

  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">
          <GraduationCap className="me-2" size={24} />
          Gestión de Notas
        </h1>
        {hasRole(['admin', 'profesor']) && (
          <button
            className="btn btn-primary btn-sm shadow-sm"
            onClick={() => handleOpenModal()}
          >
            <Plus size={16} className="me-1" />
            Nueva Nota
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-primary shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                    Total Notas
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {filteredNotas.length}
                  </div>
                </div>
                <div className="col-auto">
                  <GraduationCap className="text-gray-300" size={32} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-success shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                    Promedio General
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {getPromedio()} / 5.0
                  </div>
                </div>
                <div className="col-auto">
                  <TrendingUp className="text-gray-300" size={32} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-info shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                    Notas Excelentes (≥4.5)
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {filteredNotas.filter(n => n.valor >= 4.5).length}
                  </div>
                </div>
                <div className="col-auto">
                  <Award className="text-gray-300" size={32} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-warning shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                    Materias Diferentes
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {[...new Set(filteredNotas.map(n => n.materiaId))].length}
                  </div>
                </div>
                <div className="col-auto">
                  <BookOpen className="text-gray-300" size={32} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card shadow mb-4">
        <div className="card-header py-3">
          <h6 className="m-0 font-weight-bold text-primary">Filtros</h6>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-3 mb-3">
              <div className="input-group">
                <span className="input-group-text">
                  <Search size={16} />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Filtrar por materia..."
                value={filterMateria}
                onChange={(e) => setFilterMateria(e.target.value)}
              />
              <small className="form-text text-muted">Escribe el nombre de la materia</small>
            </div>
            {hasRole(['admin', 'profesor']) && (
              <div className="col-md-3 mb-3">
                <select
                  className="form-control"
                  value={filterEstudiante}
                  onChange={(e) => setFilterEstudiante(e.target.value)}
                >
                  <option value="">Todos los estudiantes</option>
                  {estudiantes.map(estudiante => (
                    <option key={estudiante.id} value={estudiante.id}>
                      {estudiante.usuario?.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="col-md-3 mb-3">
              <select
                className="form-control"
                value={filterTipo}
                onChange={(e) => setFilterTipo(e.target.value)}
              >
                <option value="">Todos los tipos</option>
                {getTipos().map(tipo => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Notas List */}
      <div className="card shadow mb-4">
        <div className="card-header py-3">
          <h6 className="m-0 font-weight-bold text-primary">
            Lista de Notas ({filteredNotas.length})
          </h6>
        </div>
        <div className="card-body">
          {filteredNotas.length === 0 ? (
            <div className="text-center py-4">
              <GraduationCap size={48} className="text-muted mb-3" />
              <p className="text-muted">No se encontraron notas</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead className="table-light">
                  <tr>
                    {hasRole(['admin', 'profesor']) && <th>Estudiante</th>}
                    <th>Materia</th>
                    <th>Tipo</th>
                    <th>Nota</th>
                    <th>Comentario</th>
                    <th>Fecha</th>
                    {hasRole(['admin', 'profesor']) && <th>Acciones</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredNotas.map(nota => (
                    <tr key={nota.id}>
                      {hasRole(['admin', 'profesor']) && (
                        <td>
                          <div className="d-flex align-items-center">
                            <User size={16} className="me-2 text-muted" />
                            {getEstudianteNombre(nota.estudianteId)}
                          </div>
                        </td>
                      )}
                      <td>
                        <div className="d-flex align-items-center">
                          <BookOpen size={16} className="me-2 text-muted" />
                          {getMateriaNombre(nota)}
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-secondary">{nota.tipo}</span>
                      </td>
                      <td>
                        <span className={`badge bg-${getNotaColor(nota.valor)} fs-6`}>
                          {nota.valor.toFixed(2)}
                        </span>
                      </td>
                      <td>
                        <div className="text-truncate" style={{ maxWidth: '200px' }}>
                          {nota.comentario || 'Sin comentarios'}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Calendar size={16} className="me-2 text-muted" />
                          {nota.fecha}
                        </div>
                      </td>
                      {hasRole(['admin', 'profesor']) && (
                        <td>
                          <div className="btn-group" role="group">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleOpenModal(nota)}
                              title="Editar"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(nota.id)}
                              title="Eliminar"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingNota ? 'Editar Nota' : 'Nueva Nota'}
                </h5>
                <button type="button" className="btn-close" onClick={handleCloseModal}></button>
              </div>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Estudiante *</label>
                    <select
                      className={`form-control ${errors.estudianteId ? 'is-invalid' : ''}`}
                      {...register('estudianteId', {
                        required: 'Selecciona un estudiante'
                      })}
                    >
                      <option value="">Seleccionar estudiante</option>
                      {estudiantes.map(estudiante => (
                        <option key={estudiante.id} value={estudiante.id}>
                          {estudiante.usuario?.nombre}
                        </option>
                      ))}
                    </select>
                    {errors.estudianteId && (
                      <div className="invalid-feedback">{errors.estudianteId.message}</div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      <BookOpen size={16} className="me-2" />
                      Materia
                    </label>
                    {usuario.materiaNombre ? (
                      <div className="alert alert-info mb-0">
                        <strong>{usuario.materiaNombre}</strong>
                        <p className="mb-0 small">Esta es tu materia asignada. Las notas se registrarán automáticamente con esta materia.</p>
                      </div>
                    ) : (
                      <>
                        <input
                          type="text"
                          className={`form-control ${errors.nombreMateria ? 'is-invalid' : ''}`}
                          placeholder="Ejemplo: Backend 1, Frontend, Bases de Datos..."
                          {...register('nombreMateria', {
                            required: 'El nombre de la materia es obligatorio',
                            minLength: {
                              value: 2,
                              message: 'El nombre debe tener al menos 2 caracteres'
                            },
                            maxLength: {
                              value: 100,
                              message: 'El nombre no puede exceder 100 caracteres'
                            },
                            pattern: {
                              value: /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s-]+$/,
                              message: 'Solo se permiten letras, números, espacios y guiones'
                            }
                          })}
                        />
                        {errors.nombreMateria && (
                          <div className="invalid-feedback">{errors.nombreMateria.message}</div>
                        )}
                        <small className="form-text text-muted">
                          No tienes una materia asignada. Escribe el nombre de la materia manualmente.
                        </small>
                      </>
                    )}
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Tipo *</label>
                      <select
                        className={`form-control ${errors.tipo ? 'is-invalid' : ''}`}
                        {...register('tipo', {
                          required: 'Selecciona un tipo'
                        })}
                      >
                        <option value="">Seleccionar tipo</option>
                        {NotasApiService.getTiposEvaluacion().map(tipo => (
                          <option key={tipo.value} value={tipo.value}>
                            {tipo.label}
                          </option>
                        ))}
                      </select>
                      {errors.tipo && (
                        <div className="invalid-feedback">{errors.tipo.message}</div>
                      )}
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Nota * (0.0 - 5.0)</label>
                      <input
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        className={`form-control ${errors.valor ? 'is-invalid' : ''}`}
                        {...register('valor', {
                          required: 'La nota es obligatoria',
                          min: { value: 0, message: 'La nota mínima es 0.0' },
                          max: { value: 5, message: 'La nota máxima es 5.0' }
                        })}
                      />
                      {errors.valor && (
                        <div className="invalid-feedback">{errors.valor.message}</div>
                      )}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Fecha *</label>
                    <input
                      type="date"
                      className={`form-control ${errors.fecha ? 'is-invalid' : ''}`}
                      {...register('fecha', {
                        required: 'La fecha es obligatoria'
                      })}
                    />
                    {errors.fecha && (
                      <div className="invalid-feedback">{errors.fecha.message}</div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Comentario</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Comentarios adicionales sobre la nota..."
                      {...register('comentario')}
                    />
                    <small className="text-muted">
                      Solo visible para docentes, administradores y familiares
                    </small>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingNota ? 'Actualizar' : 'Crear'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notas;
