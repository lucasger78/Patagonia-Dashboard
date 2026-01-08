import React, { useState, useEffect } from 'react';

// ✅ CREDENCIALES CONFIGURADAS
const SUPABASE_URL = 'https://opgbfkepojmotwhlilws.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wZ2Jma2Vwb2ptb3R3aGxpbHdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4NDAxOTgsImV4cCI6MjA4MDQxNjE5OH0.Bjeto2NlNv-IQt65EzILMeEgffKxhJeKZ4-IuA7Da8g';

export default function App() {
  const [vista, setVista] = useState('home'); // home, turnos, pacientes
  const [turnos, setTurnos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('todos');

  // Función para hacer fetch a Supabase
  const supabaseFetch = async (table) => {
    const url = `${SUPABASE_URL}/rest/v1/${table}?select=*&order=id.desc`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  };

  // Cargar datos
  const cargarDatos = async () => {
    setLoading(true);
    setError(null);
    try {
      const turnosData = await supabaseFetch('turnos');
      const pacientesData = await supabaseFetch('pacientes');

      setTurnos(turnosData || []);
      setPacientes(pacientesData || []);
    } catch (err) {
      console.error('Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vista !== 'home') {
      cargarDatos();
    }
  // Auto-actualizar solo en vista de turnos cada 10 minutos
  let interval;
  if (vista === 'turnos') {
    interval = setInterval(cargarDatos, 600000); // 600000ms = 10 minutos
  }

  return () => {
    if (interval) clearInterval(interval);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [vista]);

  const formatearFecha = (fechaISO) => {
    if (!fechaISO) return '';
    const [yyyy, mm, dd] = fechaISO.split('-');
    return `${dd}/${mm}/${yyyy}`;
  };

  const formatearHora = (horaSQL) => {
    if (!horaSQL) return '';
    return horaSQL.substring(0, 5);
  };

  // Filtrar turnos
  const turnosFiltrados = turnos.filter(turno => {
    if (turno.cancelado) return false;

    const hoy = new Date().toISOString().split('T')[0];
    if (filtro === 'hoy' && turno.fecha_turno !== hoy) return false;
    if (filtro === 'pendientes' && turno.comprobante_recibido) return false;
    if (filtro === 'confirmados' && !turno.comprobante_recibido) return false;

    if (busqueda) {
      const search = busqueda.toLowerCase();
      return (
        turno.nombre?.toLowerCase().includes(search) ||
        turno.dni?.toString().includes(search) ||
        turno.servicios?.toLowerCase().includes(search)
      );
    }

    return true;
  });

  // Filtrar pacientes
  const pacientesFiltrados = pacientes.filter(paciente => {
    if (busqueda) {
      const search = busqueda.toLowerCase();
      return (
        paciente.nombre?.toLowerCase().includes(search) ||
        paciente.dni?.toString().includes(search) ||
        paciente.email?.toLowerCase().includes(search)
      );
    }
    return true;
  });

  // ========== VISTA HOME ==========
  if (vista === 'home') {
    return (
      <>
        <link 
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" 
          rel="stylesheet"
        />
        <div className="d-flex align-items-center justify-content-center bg-primary bg-gradient" style={{width: '100vw', height: '100vh', margin: 0, padding: 0}}>
          <div className="text-center text-white">
          <img 
              src="turnos-dashboard\Diseño sin título.jpg" 
              alt="Centro Médico Patagonia" 
              style={{width: '200px', marginBottom: '20px'}}
            />
            <h1 className="display-1 fw-bold mb-4">Centro Médico Patagonia</h1>
            <p className="lead mb-5">Sistema de Gestión</p>
            <div className="d-flex gap-3 justify-content-center">
              <button 
                className="btn btn-light btn-lg px-5 py-3 shadow"
                onClick={() => setVista('turnos')}
              >
                📅 Ver Turnos
              </button>
              <button 
                className="btn btn-outline-light btn-lg px-5 py-3 shadow"
                onClick={() => setVista('pacientes')}
              >
                👥 Ver Pacientes
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ========== VISTA TURNOS ==========
  if (vista === 'turnos') {
    return (
      <>
        <link 
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" 
          rel="stylesheet"
        />
        <nav className="navbar navbar-dark bg-primary">
          <div className="container-fluid">
            <span className="navbar-brand mb-0 h1">📅 Turnos - Centro Médico Patagonia</span>
            <button className="btn btn-outline-light" onClick={() => setVista('home')}>
              ← Volver al Inicio
            </button>
          </div>
        </nav>

        <div className="container-fluid py-4">
          {/* Estadísticas */}
          <div className="row g-3 mb-4">
            <div className="col-md-3">
              <div className="card bg-primary text-white">
                <div className="card-body">
                  <h6 className="card-subtitle mb-2">Total Turnos</h6>
                  <h2 className="card-title">{turnos.filter(t => !t.cancelado).length}</h2>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-success text-white">
                <div className="card-body">
                  <h6 className="card-subtitle mb-2">Confirmados</h6>
                  <h2 className="card-title">
                    {turnos.filter(t => !t.cancelado && t.comprobante_recibido).length}
                  </h2>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-warning text-white">
                <div className="card-body">
                  <h6 className="card-subtitle mb-2">Pendientes</h6>
                  <h2 className="card-title">
                    {turnos.filter(t => !t.cancelado && !t.comprobante_recibido).length}
                  </h2>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-info text-white">
                <div className="card-body">
                  <h6 className="card-subtitle mb-2">Pacientes</h6>
                  <h2 className="card-title">{pacientes.length}</h2>
                </div>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className="card mb-4">
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-6">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="🔍 Buscar por nombre, DNI o servicio..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <div className="btn-group w-100" role="group">
                    <button
                      className={`btn ${filtro === 'todos' ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => setFiltro('todos')}
                    >
                      Todos
                    </button>
                    <button
                      className={`btn ${filtro === 'hoy' ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => setFiltro('hoy')}
                    >
                      Hoy
                    </button>
                    <button
                      className={`btn ${filtro === 'pendientes' ? 'btn-warning' : 'btn-outline-warning'}`}
                      onClick={() => setFiltro('pendientes')}
                    >
                      Pendientes
                    </button>
                    <button
                      className={`btn ${filtro === 'confirmados' ? 'btn-success' : 'btn-outline-success'}`}
                      onClick={() => setFiltro('confirmados')}
                    >
                      Confirmados
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla */}
          <div className="card">
            <div className="card-body">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Cargando...</span>
                  </div>
                  <p className="mt-3">Cargando turnos...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger">
                  <h5>Error al cargar datos</h5>
                  <p>{error}</p>
                  <button className="btn btn-danger" onClick={cargarDatos}>Reintentar</button>
                </div>
              ) : turnosFiltrados.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-muted">No hay turnos que mostrar</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover table-striped">
                    <thead className="table-dark">
                      <tr>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Paciente</th>
                        <th>DNI</th>
                        <th>Servicio</th>
                        <th>Teléfono</th>
                        <th>Precio</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {turnosFiltrados.map((turno) => (
                        <tr key={turno.id}>
                          <td>{formatearFecha(turno.fecha_turno)}</td>
                          <td>{formatearHora(turno.hora)}</td>
                          <td>
                            <strong>{turno.nombre}</strong><br />
                            <small className="text-muted">{turno.email}</small>
                          </td>
                          <td>{turno.dni}</td>
                          <td>{turno.servicios}</td>
                          <td>{turno.telefono}</td>
                          <td><strong>${turno.precio?.toLocaleString('es-AR')}</strong></td>
                          <td>
                            {turno.comprobante_recibido ? (
                              <span className="badge bg-success">✓ Confirmado</span>
                            ) : (
                              <span className="badge bg-warning text-dark">⏳ Pendiente</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="card-footer text-muted text-center">
              Mostrando {turnosFiltrados.length} de {turnos.filter(t => !t.cancelado).length} turnos activos
            </div>
          </div>
        </div>
      </>
    );
  }

  // ========== VISTA PACIENTES ==========
  if (vista === 'pacientes') {
    return (
      <>
        <link 
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" 
          rel="stylesheet"
        />
        <nav className="navbar navbar-dark bg-info">
          <div className="container-fluid">
            <span className="navbar-brand mb-0 h1">👥 Pacientes - Centro Médico Patagonia</span>
            <button className="btn btn-outline-light" onClick={() => setVista('home')}>
              ← Volver al Inicio
            </button>
          </div>
        </nav>

        <div className="container-fluid py-4">
          {/* Estadísticas */}
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card bg-info text-white">
                <div className="card-body">
                  <h6 className="card-subtitle mb-2">Total Pacientes</h6>
                  <h2 className="card-title">{pacientes.length}</h2>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card bg-primary text-white">
                <div className="card-body">
                  <h6 className="card-subtitle mb-2">Con Turnos Activos</h6>
                  <h2 className="card-title">
                    {new Set(turnos.filter(t => !t.cancelado).map(t => t.dni)).size}
                  </h2>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card bg-success text-white">
                <div className="card-body">
                  <h6 className="card-subtitle mb-2">Registros Completos</h6>
                  <h2 className="card-title">
                    {pacientes.filter(p => p.email && p.telefono).length}
                  </h2>
                </div>
              </div>
            </div>
          </div>

          {/* Búsqueda */}
          <div className="card mb-4">
            <div className="card-body">
              <input
                type="text"
                className="form-control"
                placeholder="🔍 Buscar por nombre, DNI o email..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>

          {/* Tabla */}
          <div className="card">
            <div className="card-body">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-info" role="status">
                    <span className="visually-hidden">Cargando...</span>
                  </div>
                  <p className="mt-3">Cargando pacientes...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger">
                  <h5>Error al cargar datos</h5>
                  <p>{error}</p>
                  <button className="btn btn-danger" onClick={cargarDatos}>Reintentar</button>
                </div>
              ) : pacientesFiltrados.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-muted">No hay pacientes que mostrar</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover table-striped">
                    <thead className="table-dark">
                      <tr>
                        <th>ID</th>
                        <th>DNI</th>
                        <th>Nombre</th>
                        <th>Email</th>
                        <th>Teléfono</th>
                        <th>Fecha Nacimiento</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pacientesFiltrados.map((paciente) => (
                        <tr key={paciente.id}>
                          <td>{paciente.id}</td>
                          <td><strong>{paciente.dni}</strong></td>
                          <td>{paciente.nombre}</td>
                          <td>{paciente.email}</td>
                          <td>{paciente.telefono}</td>
                          <td>{formatearFecha(paciente.fecha_nacimiento)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="card-footer text-muted text-center">
              Mostrando {pacientesFiltrados.length} de {pacientes.length} pacientes
            </div>
          </div>
        </div>
      </>
    );
  }
}