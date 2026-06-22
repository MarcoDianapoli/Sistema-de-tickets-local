import React, { useState, useEffect } from 'react';
import { fetchUsers, createUser, updateUser, deleteUser, fetchCategorias, createCategoria, updateCategoria, deleteCategoria, fetchPrioridades, createPrioridad, updatePrioridad, deletePrioridad } from '../services/api';
import { useModal } from '../context/ModalContext';
import { Edit2, Trash2, Plus, Users, Settings as SettingsIcon } from 'lucide-react';

const SettingsDashboard = () => {
  const { showAlert, showConfirm, showPrompt } = useModal();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // User form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    user_name: '',
    user_pass: '',
    nombre: '',
    user_type: 1
  });

  // Category form state
  const [categorias, setCategorias] = useState([]);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [isCatEditing, setIsCatEditing] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [catFormData, setCatFormData] = useState({ nombre: '', activa: true });

  // Priority form state
  const [prioridades, setPrioridades] = useState([]);
  const [prioModalOpen, setPrioModalOpen] = useState(false);
  const [isPrioEditing, setIsPrioEditing] = useState(false);
  const [editingPrioId, setEditingPrioId] = useState(null);
  const [prioFormData, setPrioFormData] = useState({ nombre: '', horas_resolucion: 24, activa: true });

  const loadUsers = async () => {
    try {
      const data = await fetchUsers();
      setUsers(data);
    } catch (err) {
      await showAlert('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const loadCategorias = async () => {
    try {
      const data = await fetchCategorias();
      setCategorias(data);
    } catch (err) {
      await showAlert('Error al cargar categorías');
    }
  };

  const loadPrioridades = async () => {
    try {
      const data = await fetchPrioridades();
      setPrioridades(data);
    } catch (err) {
      await showAlert('Error al cargar prioridades');
    }
  };

  useEffect(() => {
    loadUsers();
    loadCategorias();
    loadPrioridades();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'user_type' ? Number(value) : value }));
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!formData.user_name || !formData.user_pass) {
      await showAlert('Usuario y contraseña son obligatorios');
      return;
    }
    
    try {
      if (isEditing) {
        await updateUser(editingId, formData);
        await showAlert('Usuario actualizado correctamente');
      } else {
        await createUser(formData);
        await showAlert('Usuario creado correctamente');
      }
      loadUsers();
      resetForm();
    } catch (err) {
      await showAlert(err.message || 'Error al guardar el usuario');
    }
  };

  const handleEdit = (u) => {
    setIsEditing(true);
    setIsModalOpen(true);
    setEditingId(u.user_id);
    setFormData({
      user_name: u.user_name,
      user_pass: u.user_pass,
      nombre: u.nombre,
      user_type: u.user_type
    });
  };

  const handleDelete = async (u) => {
    const confirm = await showConfirm(`¿Estás seguro de eliminar al usuario ${u.user_name}?`);
    if (confirm) {
      try {
        await deleteUser(u.user_id);
        await showAlert('Usuario eliminado');
        loadUsers();
      } catch (err) {
        await showAlert('Error al eliminar usuario');
      }
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ user_name: '', user_pass: '', nombre: '', user_type: 1 });
  };

  // Category Handlers
  const handleCatInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCatFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSaveCat = async (e) => {
    e.preventDefault();
    if (!catFormData.nombre) return;
    
    try {
      if (isCatEditing) {
        await updateCategoria(editingCatId, catFormData);
        await showAlert('Categoría actualizada');
      } else {
        await createCategoria(catFormData);
        await showAlert('Categoría creada');
      }
      loadCategorias();
      resetCatForm();
    } catch (err) {
      await showAlert(err.message || 'Error al guardar categoría');
    }
  };

  const handleEditCat = (c) => {
    setIsCatEditing(true);
    setCatModalOpen(true);
    setEditingCatId(c.id);
    setCatFormData({ nombre: c.nombre, activa: c.activa });
  };

  const handleDeleteCat = async (c) => {
    const confirm = await showConfirm(`¿Estás seguro de eliminar la categoría "${c.nombre}"?`);
    if (confirm) {
      try {
        await deleteCategoria(c.id);
        await showAlert('Categoría eliminada');
        loadCategorias();
      } catch (err) {
        await showAlert('Error al eliminar categoría');
      }
    }
  };

  const resetCatForm = () => {
    setIsCatEditing(false);
    setCatModalOpen(false);
    setEditingCatId(null);
    setCatFormData({ nombre: '', activa: true });
  };

  // Priority Handlers
  const handlePrioInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPrioFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : (name === 'horas_resolucion' ? Number(value) : value) }));
  };

  const handleSavePrio = async (e) => {
    e.preventDefault();
    if (!prioFormData.nombre || prioFormData.horas_resolucion === undefined) return;
    
    try {
      if (isPrioEditing) {
        await updatePrioridad(editingPrioId, prioFormData);
        await showAlert('Prioridad actualizada');
      } else {
        await createPrioridad(prioFormData);
        await showAlert('Prioridad creada');
      }
      loadPrioridades();
      resetPrioForm();
    } catch (err) {
      await showAlert(err.message || 'Error al guardar prioridad');
    }
  };

  const handleEditPrio = (p) => {
    setIsPrioEditing(true);
    setPrioModalOpen(true);
    setEditingPrioId(p.id);
    setPrioFormData({ nombre: p.nombre, horas_resolucion: p.horas_resolucion, activa: p.activa });
  };

  const handleDeletePrio = async (p) => {
    const confirm = await showConfirm(`¿Estás seguro de eliminar la prioridad "${p.nombre}"?`);
    if (confirm) {
      try {
        await deletePrioridad(p.id);
        await showAlert('Prioridad eliminada');
        loadPrioridades();
      } catch (err) {
        await showAlert('Error al eliminar prioridad');
      }
    }
  };

  const resetPrioForm = () => {
    setIsPrioEditing(false);
    setPrioModalOpen(false);
    setEditingPrioId(null);
    setPrioFormData({ nombre: '', horas_resolucion: 24, activa: true });
  };

  return (
    <>
      <div style={{ display: 'flex', gap: '2rem', height: 'calc(100vh - 100px)' }}>
      {/* Sidebar */}
      <div style={{ width: '250px', background: '#1a1a1a', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', padding: '1rem' }}>
        <h3 style={{ color: '#888', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '1px', paddingLeft: '0.5rem' }}>Configuración</h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          <li>
            <button 
              onClick={() => setActiveTab('users')}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.8rem 1rem', background: activeTab === 'users' ? 'rgba(255,255,255,0.1)' : 'transparent',
                border: 'none', borderRadius: '8px', color: activeTab === 'users' ? '#fff' : '#aaa',
                cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left', fontWeight: activeTab === 'users' ? 600 : 400
              }}
            >
              <Users size={18} />
              Gestión de Usuarios
            </button>
          </li>
          <li>
            <button 
              onClick={() => setActiveTab('system')}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.8rem 1rem', background: activeTab === 'system' ? 'rgba(255,255,255,0.1)' : 'transparent',
                border: 'none', borderRadius: '8px', color: activeTab === 'system' ? '#fff' : '#aaa',
                cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left', fontWeight: activeTab === 'system' ? 600 : 400
              }}
            >
              <SettingsIcon size={18} />
              Sistema
            </button>
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, background: '#1a1a1a', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', padding: '2rem', overflowY: 'auto' }}>
        {activeTab === 'users' && (
          <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ margin: 0, color: 'var(--accent-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={24} /> Gestión de Usuarios
              </h2>
              <button 
                onClick={() => { resetForm(); setIsModalOpen(true); }}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Plus size={18} /> Nuevo Usuario
              </button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
              
              {/* Users List */}
              <div>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Lista de Usuarios</h3>
                {loading ? <p>Cargando usuarios...</p> : (
                  <div style={{ background: '#121212', borderRadius: '8px', overflow: 'hidden', border: '1px solid #333' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
                        <tr>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>ID</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>Usuario</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>Nombre</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>Rol</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333', textAlign: 'right' }}>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.user_id} style={{ borderBottom: '1px solid #222' }}>
                            <td style={{ padding: '1rem', color: '#888' }}>#{u.user_id}</td>
                            <td style={{ padding: '1rem', fontWeight: 500 }}>{u.user_name}</td>
                            <td style={{ padding: '1rem' }}>{u.nombre}</td>
                            <td style={{ padding: '1rem' }}>
                              <span style={{ 
                                padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem',
                                background: u.user_type === 99 ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255,255,255,0.1)',
                                color: u.user_type === 99 ? '#4caf50' : '#aaa'
                              }}>
                                {u.user_type === 99 ? 'Admin' : 'Usuario'}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                              <button onClick={() => handleEdit(u)} style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', marginRight: '0.5rem' }}>
                                <Edit2 size={16} />
                              </button>
                              <button onClick={() => handleDelete(u)} style={{ background: 'transparent', border: 'none', color: '#f44336', cursor: 'pointer' }}>
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ margin: 0, color: 'var(--accent-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <SettingsIcon size={24} />
                Configuración del Sistema
              </h2>
              <button 
                onClick={() => setCatModalOpen(true)}
                className="btn btn-primary" 
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Plus size={18} />
                Nueva Categoría
              </button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
              <div>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Categorías de Tickets</h3>
                {loading ? <p>Cargando...</p> : (
                  <div style={{ background: '#121212', borderRadius: '8px', overflow: 'hidden', border: '1px solid #333' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
                        <tr>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>ID</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>Nombre</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>Estado</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333', textAlign: 'right' }}>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {categorias.map(c => (
                          <tr key={c.id} style={{ borderBottom: '1px solid #222' }}>
                            <td style={{ padding: '1rem', color: '#888' }}>#{c.id}</td>
                            <td style={{ padding: '1rem', fontWeight: 500 }}>{c.nombre}</td>
                            <td style={{ padding: '1rem' }}>
                              <span style={{ 
                                padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem',
                                background: c.activa ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)',
                                color: c.activa ? '#4caf50' : '#f44336'
                              }}>
                                {c.activa ? 'Activa' : 'Inactiva'}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                              <button onClick={() => handleEditCat(c)} style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', marginRight: '0.5rem' }}>
                                <Edit2 size={16} />
                              </button>
                              <button onClick={() => handleDeleteCat(c)} style={{ background: 'transparent', border: 'none', color: '#f44336', cursor: 'pointer' }}>
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.1rem' }}>Prioridades / SLAs</h3>
                  <button onClick={() => setPrioModalOpen(true)} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>+ Prioridad</button>
                </div>
                {loading ? <p>Cargando...</p> : (
                  <div style={{ background: '#121212', borderRadius: '8px', overflow: 'hidden', border: '1px solid #333' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
                        <tr>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>Nombre</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>Tiempo (SLA)</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333' }}>Estado</th>
                          <th style={{ padding: '1rem', borderBottom: '1px solid #333', textAlign: 'right' }}>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {prioridades.map(p => (
                          <tr key={p.id} style={{ borderBottom: '1px solid #222' }}>
                            <td style={{ padding: '1rem', fontWeight: 500 }}>{p.nombre}</td>
                            <td style={{ padding: '1rem', color: '#888' }}>{p.horas_resolucion} hrs</td>
                            <td style={{ padding: '1rem' }}>
                              <span style={{ 
                                padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem',
                                background: p.activa ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)',
                                color: p.activa ? '#4caf50' : '#f44336'
                              }}>
                                {p.activa ? 'Activa' : 'Inactiva'}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                              <button onClick={() => handleEditPrio(p)} style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', marginRight: '0.5rem' }}>
                                <Edit2 size={16} />
                              </button>
                              <button onClick={() => handleDeletePrio(p)} style={{ background: 'transparent', border: 'none', color: '#f44336', cursor: 'pointer' }}>
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>

    {/* Add/Edit Modal */}
    {isModalOpen && (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(4px)',
        display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
      }}>
        <div className="fade-in" style={{
          background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px',
          padding: '2rem', width: '90%', maxWidth: '450px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
        }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: isEditing ? 'var(--info)' : 'var(--success)' }}>
            {isEditing ? <Edit2 size={18} /> : <Plus size={18} />}
            {isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}
          </h3>
          
          <form onSubmit={handleSaveUser}>
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Nombre Completo</label>
              <input type="text" name="nombre" value={formData.nombre} onChange={handleInputChange} placeholder="Ej. Juan Pérez" style={{ width: '100%', background: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '0.9rem', padding: '0.75rem', outline: 'none', transition: 'border-color 0.2s' }} />
            </div>
            
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Nombre de Usuario (Login)</label>
              <input type="text" name="user_name" value={formData.user_name} onChange={handleInputChange} placeholder="Ej. jperez" required disabled={isEditing} style={{ width: '100%', background: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '0.9rem', padding: '0.75rem', outline: 'none', transition: 'border-color 0.2s', opacity: isEditing ? 0.5 : 1 }} />
            </div>
            
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Contraseña</label>
              <input type="text" name="user_pass" value={formData.user_pass} onChange={handleInputChange} placeholder="Escribe la contraseña..." required style={{ width: '100%', background: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '0.9rem', padding: '0.75rem', outline: 'none', transition: 'border-color 0.2s' }} />
              <small style={{ color: '#666', marginTop: '0.4rem', display: 'block', fontSize: '0.75rem' }}>* Visible para el admin temporalmente.</small>
            </div>
            
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Rol del Sistema</label>
              <select name="user_type" value={formData.user_type} onChange={handleInputChange} style={{ width: '100%', background: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '0.9rem', padding: '0.75rem', outline: 'none', transition: 'border-color 0.2s', appearance: 'none' }}>
                <option value={1}>Usuario Regular</option>
                <option value={99}>Administrador</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="button" onClick={resetForm} className="btn btn-ghost" style={{ flex: 1 }}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {isEditing ? 'Guardar Cambios' : 'Crear Usuario'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
    {/* Add/Edit Category Modal */}
    {catModalOpen && (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(4px)',
        display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
      }}>
        <div className="fade-in" style={{
          background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px',
          padding: '2rem', width: '90%', maxWidth: '450px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
        }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: isCatEditing ? 'var(--info)' : 'var(--success)' }}>
            {isCatEditing ? <Edit2 size={18} /> : <Plus size={18} />}
            {isCatEditing ? 'Editar Categoría' : 'Nueva Categoría'}
          </h3>
          
          <form onSubmit={handleSaveCat}>
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Nombre de la Categoría</label>
              <input type="text" name="nombre" value={catFormData.nombre} onChange={handleCatInputChange} placeholder="Ej. Mantenimiento" required style={{ width: '100%', background: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '0.9rem', padding: '0.75rem', outline: 'none', transition: 'border-color 0.2s' }} />
            </div>

            {isCatEditing && (
              <div style={{ marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" name="activa" checked={catFormData.activa} onChange={handleCatInputChange} id="catActiva" />
                <label htmlFor="catActiva" style={{ fontSize: '0.9rem', color: '#fff', cursor: 'pointer' }}>Categoría Activa</label>
              </div>
            )}
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="button" onClick={resetCatForm} className="btn btn-ghost" style={{ flex: 1 }}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {isCatEditing ? 'Guardar Cambios' : 'Crear Categoría'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
    {/* Add/Edit Priority Modal */}
    {prioModalOpen && (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(4px)',
        display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
      }}>
        <div className="fade-in" style={{
          background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px',
          padding: '2rem', width: '90%', maxWidth: '450px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
        }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: isPrioEditing ? 'var(--info)' : 'var(--success)' }}>
            {isPrioEditing ? <Edit2 size={18} /> : <Plus size={18} />}
            {isPrioEditing ? 'Editar Prioridad' : 'Nueva Prioridad'}
          </h3>
          
          <form onSubmit={handleSavePrio}>
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Nombre de la Prioridad</label>
              <input type="text" name="nombre" value={prioFormData.nombre} onChange={handlePrioInputChange} placeholder="Ej. Alta" required style={{ width: '100%', background: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '0.9rem', padding: '0.75rem', outline: 'none', transition: 'border-color 0.2s' }} />
            </div>

            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Horas para resolver (SLA)</label>
              <input type="number" name="horas_resolucion" value={prioFormData.horas_resolucion} onChange={handlePrioInputChange} placeholder="Ej. 24" required min="1" style={{ width: '100%', background: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '0.9rem', padding: '0.75rem', outline: 'none', transition: 'border-color 0.2s' }} />
            </div>

            {isPrioEditing && (
              <div style={{ marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" name="activa" checked={prioFormData.activa} onChange={handlePrioInputChange} id="prioActiva" />
                <label htmlFor="prioActiva" style={{ fontSize: '0.9rem', color: '#fff', cursor: 'pointer' }}>Prioridad Activa</label>
              </div>
            )}
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="button" onClick={resetPrioForm} className="btn btn-ghost" style={{ flex: 1 }}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {isPrioEditing ? 'Guardar Cambios' : 'Crear Prioridad'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
    </>

  );
};

export default SettingsDashboard;
