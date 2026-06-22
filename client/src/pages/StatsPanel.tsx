import React, { useEffect, useState } from 'react';
import { fetchStats } from '../services/api';
import { useModal } from '../context/ModalContext';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const StatsPanel = () => {
  const [stats, setStats] = useState(null);
  const [filterTecnico, setFilterTecnico] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { showModal } = useModal();

  const handleMotivoClick = (motivo) => {
    const tickets = stats.delayedTickets?.filter(t => t.motivo_retraso === motivo) || [];
    showModal(
      <div style={{ padding: '1rem' }}>
        <h3 style={{ color: 'var(--accent-color)', marginBottom: '1rem' }}>Tickets Retrasados: {motivo}</h3>
        {tickets.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No hay tickets para este motivo.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', maxHeight: '60vh', overflowY: 'auto' }}>
            {tickets.map(t => (
              <div key={t.id} style={{ background: '#1a1a1a', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <strong style={{ color: '#fff' }}>Ticket #{t.id} - {t.problema?.split('\n')[0]}</strong>
                  <span style={{ background: 'rgba(244, 67, 54, 0.1)', color: '#f44336', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                    Retraso: {Math.round(t.retraso_minutos / 60 * 10) / 10} h
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Reportó: {t.reporta} | Atendió: {t.toma}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await fetchStats(filterTecnico, startDate, endDate);
        setStats(data);
      } catch (err) {
        console.error(err);
      }
    };
    loadStats();
    
    // Auto refresh every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, [filterTecnico, startDate, endDate]);

  if (!stats) return <div style={{ textAlign: 'center', marginTop: '2rem' }}>Cargando estadísticas...</div>;

  const statusData = {
    labels: ['Pendientes', 'En Proceso', 'Cerrados'],
    datasets: [
      {
        data: [stats.totales.pendientes, stats.totales.enProceso, stats.totales.cerrados],
        backgroundColor: [
          'rgba(198, 166, 107, 0.8)', // Warning
          'rgba(107, 148, 198, 0.8)', // Info
          'rgba(107, 198, 133, 0.8)'  // Success
        ],
        borderColor: [
          'rgba(198, 166, 107, 1)',
          'rgba(107, 148, 198, 1)',
          'rgba(107, 198, 133, 1)'
        ],
        borderWidth: 1,
      },
    ],
  };

  const slaData = {
    labels: ['A tiempo', 'Atrasados'],
    datasets: [
      {
        data: [stats.sla?.onTime || 0, stats.sla?.late || 0],
        backgroundColor: [
          'rgba(107, 198, 133, 0.8)', // Success
          'rgba(244, 67, 54, 0.8)', // Error/Late
        ],
        borderColor: [
          'rgba(107, 198, 133, 1)',
          'rgba(244, 67, 54, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const priorityAvgData = {
    labels: stats.avgByPriority?.map(p => p.nombre) || [],
    datasets: [
      {
        label: 'Promedio de Cierre (min)',
        data: stats.avgByPriority?.map(p => p.avgMinutos) || [],
        backgroundColor: 'rgba(107, 148, 198, 0.8)',
      }
    ]
  };

  const agingData = {
    labels: stats.aging.map(t => `#${t.id}`),
    datasets: [
      {
        label: 'Días Abierto',
        data: stats.aging.map(t => t.dias_abierto),
        backgroundColor: 'rgba(198, 107, 107, 0.8)',
      }
    ]
  };

  const volumenCategoriaData = {
    labels: stats.bi?.volumenCategoria.map((c: any) => c.categoria) || [],
    datasets: [{
      data: stats.bi?.volumenCategoria.map((c: any) => c.count) || [],
      backgroundColor: ['rgba(107, 148, 198, 0.8)', 'rgba(198, 166, 107, 0.8)', 'rgba(107, 198, 133, 0.8)', 'rgba(198, 107, 107, 0.8)', 'rgba(150, 107, 198, 0.8)', 'rgba(100, 150, 150, 0.8)'],
      borderWidth: 1,
      borderColor: '#121212'
    }]
  };

  const cargaTecnicoData = {
    labels: stats.bi?.cargaTecnico.map((c: any) => c.toma) || [],
    datasets: [{
      label: 'Tickets Atendidos',
      data: stats.bi?.cargaTecnico.map((c: any) => c.count) || [],
      backgroundColor: 'rgba(107, 148, 198, 0.8)',
    }]
  };

  const ticketsAreaData = {
    labels: stats.bi?.ticketsArea.map((a: any) => a.area) || [],
    datasets: [{
      label: 'Tickets',
      data: stats.bi?.ticketsArea.map((a: any) => a.count) || [],
      backgroundColor: 'rgba(198, 166, 107, 0.8)',
    }]
  };

  const tendenciaTiempoData = {
    labels: stats.bi?.tendenciaTiempo.map((t: any) => new Date(t.fecha).toLocaleDateString()) || [],
    datasets: [{
      label: 'Nuevos Tickets',
      data: stats.bi?.tendenciaTiempo.map((t: any) => t.count) || [],
      borderColor: 'rgba(107, 198, 133, 1)',
      backgroundColor: 'rgba(107, 198, 133, 0.2)',
      tension: 0.3,
      fill: true
    }]
  };

  const slaTecnicoData = {
    labels: stats.bi?.slaTecnico.map((s: any) => s.toma) || [],
    datasets: [
      {
        label: 'A Tiempo',
        data: stats.bi?.slaTecnico.map((s: any) => s.a_tiempo) || [],
        backgroundColor: 'rgba(107, 198, 133, 0.8)',
      },
      {
        label: 'Retrasados',
        data: stats.bi?.slaTecnico.map((s: any) => s.retraso) || [],
        backgroundColor: 'rgba(244, 67, 54, 0.8)',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' as const, labels: { color: '#e0e0e0' } },
    },
    scales: {
      y: { ticks: { color: '#e0e0e0' }, grid: { color: 'rgba(255,255,255,0.1)' } },
      x: { ticks: { color: '#e0e0e0' }, grid: { display: false } }
    }
  };

  const horizontalChartOptions = {
    ...chartOptions,
    indexAxis: 'y' as const,
  };

  const stackedChartOptions = {
    ...chartOptions,
    scales: {
      x: { stacked: true, ticks: { color: '#e0e0e0' }, grid: { display: false } },
      y: { stacked: true, ticks: { color: '#e0e0e0' }, grid: { color: 'rgba(255,255,255,0.1)' } }
    }
  };

  const donutOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' as const, labels: { color: '#e0e0e0' } },
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2 style={{ margin: 0, color: 'var(--accent-color)' }}>Panel de Estadísticas</h2>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Desde:</label>
            <input 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)}
              style={{ background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.5rem', borderRadius: '4px', outline: 'none', fontSize: '0.9rem' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Hasta:</label>
            <input 
              type="date" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)}
              style={{ background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.5rem', borderRadius: '4px', outline: 'none', fontSize: '0.9rem' }}
            />
          </div>
          <select 
            value={filterTecnico} 
            onChange={(e) => setFilterTecnico(e.target.value)}
            style={{ background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.5rem 1rem', borderRadius: '4px', outline: 'none', minWidth: '150px' }}
          >
            <option value="All">Todos los técnicos</option>
            {stats.tecnicos && stats.tecnicos.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      
      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Total Tickets</h4>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#fff' }}>{stats.totales.total}</div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Total Pendientes</h4>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--warning)' }}>{stats.totales.pendientes}</div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Total En Proceso</h4>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--info)' }}>{stats.totales.enProceso}</div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Total Cerrados</h4>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--success)' }}>{stats.totales.cerrados}</div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Promedio de Toma</h4>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-color)' }}>{stats.promedios.tomaMinutos} <span style={{ fontSize: '1rem' }}>min</span></div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Promedio Cierre</h4>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--success)' }}>{stats.promedios.cierreMinutos} <span style={{ fontSize: '1rem' }}>min</span></div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
        <div className="glass-panel">
          <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Distribución por Estado</h4>
          <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut data={statusData} options={donutOptions} />
          </div>
        </div>
        
        <div className="glass-panel">
          <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Cumplimiento de SLA</h4>
          <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut data={slaData} options={donutOptions} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
        <div className="glass-panel">
          <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Promedio de Cierre por Prioridad</h4>
          <div style={{ height: '300px' }}>
            <Bar data={priorityAvgData} options={chartOptions} />
          </div>
        </div>

        <div className="glass-panel">
          <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Aging (Top 10 Tickets Abiertos más Antiguos)</h4>
          <div style={{ height: '300px' }}>
            <Bar data={agingData} options={chartOptions} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
        <div className="glass-panel">
          <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Tendencia de Tickets en el Tiempo</h4>
          <div style={{ height: '300px' }}>
            <Line data={tendenciaTiempoData} options={chartOptions} />
          </div>
        </div>

        <div className="glass-panel">
          <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Eficacia de SLA por Técnico</h4>
          <div style={{ height: '300px' }}>
            <Bar data={slaTecnicoData} options={stackedChartOptions} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
        <div className="glass-panel">
          <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Volumen por Categoría</h4>
          <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut data={volumenCategoriaData} options={donutOptions} />
          </div>
        </div>

        <div className="glass-panel">
          <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Carga de Trabajo por Técnico</h4>
          <div style={{ height: '300px' }}>
            <Bar data={cargaTecnicoData} options={chartOptions} />
          </div>
        </div>

        <div className="glass-panel">
          <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Tickets por Área / Departamento</h4>
          <div style={{ height: '300px' }}>
            <Bar data={ticketsAreaData} options={horizontalChartOptions} />
          </div>
        </div>
      </div>

      {stats.topMotivos && stats.topMotivos.length > 0 && (
        <div style={{ marginTop: '1.5rem' }}>
          <div className="glass-panel">
            <h4 style={{ marginBottom: '1.5rem', color: 'var(--accent-color)' }}>Top 5 Motivos de Retraso</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {stats.topMotivos.map((m, idx) => (
                <div 
                  key={idx} 
                  onClick={() => handleMotivoClick(m.motivo)}
                  style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', transition: 'background 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                >
                  <div>
                    <div style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 500, marginBottom: '0.25rem' }}>{m.motivo}</div>
                    <div style={{ color: '#888', fontSize: '0.75rem' }}>Promedio de retraso: {Math.round(m.avg_retraso_min / 60 * 10) / 10} horas</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ background: 'rgba(244, 67, 54, 0.15)', color: '#f44336', padding: '4px 12px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600 }}>{m.count} incidentes</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsPanel;
