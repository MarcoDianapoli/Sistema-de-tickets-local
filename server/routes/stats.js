import express from 'express';
import { query } from '../config/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { tecnico, startDate, endDate } = req.query;
    
    let baseWhere = '1=1';
    const params = [];

    if (tecnico && tecnico !== 'All') {
      baseWhere += ' AND toma = ?';
      params.push(tecnico);
    }
    if (startDate) {
      baseWhere += ' AND fecha_reporte >= ?';
      params.push(`${startDate} 00:00:00`);
    }
    if (endDate) {
      baseWhere += ' AND fecha_reporte <= ?';
      params.push(`${endDate} 23:59:59`);
    }

    // Total de tickets por estado
    const [pendientes] = await query(`SELECT COUNT(*) as count FROM datos WHERE ${baseWhere} AND bit = 0`, params);
    const [enProceso] = await query(`SELECT COUNT(*) as count FROM datos WHERE ${baseWhere} AND bit = 1`, params);
    const [cerrados] = await query(`SELECT COUNT(*) as count FROM datos WHERE ${baseWhere} AND bit = 2`, params);
    const [total] = await query(`SELECT COUNT(*) as count FROM datos WHERE ${baseWhere}`, params);

    // Tiempos promedio (en minutos)
    const [avgToma] = await query(`SELECT AVG(tiempo_toma_minutos) as avg FROM datos WHERE ${baseWhere} AND tiempo_toma_minutos IS NOT NULL AND tiempo_toma_minutos >= 0`, params);
    const [avgCierre] = await query(`SELECT AVG(tiempo_cierre_minutos) as avg FROM datos WHERE ${baseWhere} AND tiempo_cierre_minutos IS NOT NULL AND tiempo_cierre_minutos >= 0`, params);

    // Aging (tickets activos)
    const activos = await query(`SELECT id, reporta, area, fecha_reporte, bit, progreso FROM datos WHERE ${baseWhere} AND bit IN (0, 1) ORDER BY fecha_reporte ASC`, params);

    // SLA Metrics
    const [slaOnTime] = await query(`SELECT COUNT(*) as count FROM datos WHERE ${baseWhere} AND bit = 2 AND tentativa_cierre IS NOT NULL AND fecha_sol <= tentativa_cierre`, params);
    const [slaLate] = await query(`SELECT COUNT(*) as count FROM datos WHERE ${baseWhere} AND bit = 2 AND tentativa_cierre IS NOT NULL AND fecha_sol > tentativa_cierre`, params);

    // Averages by Priority
    // Reemplazando baseWhere para evitar problemas con prefijos de tabla
    const baseWhereD = baseWhere.replace(/toma/g, 'd.toma').replace(/fecha_reporte/g, 'd.fecha_reporte');
    const avgByPriority = await query(`
      SELECT p.nombre, AVG(d.tiempo_cierre_minutos) as avg 
      FROM datos d 
      JOIN prioridades p ON d.prioridad = p.id 
      WHERE ${baseWhereD} AND d.bit = 2 AND d.tiempo_cierre_minutos IS NOT NULL AND d.tiempo_cierre_minutos >= 0
      GROUP BY p.nombre
    `, params);

    // Top Motivos Retraso
    const topMotivos = await query(`
      SELECT motivo_retraso as motivo, 
             COUNT(*) as count,
             AVG(TIMESTAMPDIFF(MINUTE, tentativa_cierre, fecha_sol)) as avg_retraso_min
      FROM datos 
      WHERE ${baseWhere} AND bit = 2 AND motivo_retraso IS NOT NULL AND motivo_retraso != '' 
      GROUP BY motivo_retraso 
      ORDER BY count DESC 
      LIMIT 5
    `, params);

    // Tickets Retrasados Detallados
    const delayedTickets = await query(`
      SELECT id, reporta, toma, problema, fecha_reporte, tentativa_cierre, fecha_sol, motivo_retraso, TIMESTAMPDIFF(MINUTE, tentativa_cierre, fecha_sol) as retraso_minutos
      FROM datos 
      WHERE ${baseWhere} AND bit = 2 AND tentativa_cierre IS NOT NULL AND fecha_sol > tentativa_cierre
      ORDER BY retraso_minutos DESC
    `, params);

    // 1. Volumen por Categoría
    const volumenCategoria = await query(`SELECT categoria, COUNT(*) as count FROM datos WHERE ${baseWhere} GROUP BY categoria ORDER BY count DESC`, params);

    // 2. Carga por Técnico
    const cargaTecnico = await query(`SELECT toma, COUNT(*) as count FROM datos WHERE ${baseWhere} AND toma IS NOT NULL AND toma != '' GROUP BY toma ORDER BY count DESC`, params);

    // 3. Tickets por Área
    const ticketsArea = await query(`SELECT area, COUNT(*) as count FROM datos WHERE ${baseWhere} GROUP BY area ORDER BY count DESC`, params);

    // 4. Tendencia de Tiempo
    const tendenciaTiempo = await query(`SELECT DATE(fecha_reporte) as fecha, COUNT(*) as count FROM datos WHERE ${baseWhere} GROUP BY DATE(fecha_reporte) ORDER BY fecha ASC LIMIT 30`, params);

    // 5. SLA por Técnico
    const slaTecnico = await query(`
      SELECT toma, 
             COUNT(CASE WHEN fecha_sol <= tentativa_cierre THEN 1 END) as a_tiempo, 
             COUNT(CASE WHEN fecha_sol > tentativa_cierre THEN 1 END) as retraso 
      FROM datos 
      WHERE ${baseWhere} AND toma IS NOT NULL AND toma != '' AND bit = 2 AND tentativa_cierre IS NOT NULL 
      GROUP BY toma
    `, params);
    
    // Calcular el Aging actual en días
    const now = new Date();
    const ticketsAging = activos.map(t => {
      const reporteDate = new Date(t.fecha_reporte);
      const diffTime = Math.abs(now - reporteDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      return {
        ...t,
        dias_abierto: diffDays
      };
    });

    // Lista de tecnicos unicos para el filtro
    const tecnicosRows = await query(`SELECT DISTINCT toma FROM datos WHERE toma IS NOT NULL AND toma != ''`);
    const tecnicos = tecnicosRows.map(row => row.toma);

    res.json({
      totales: {
        pendientes: pendientes.count,
        enProceso: enProceso.count,
        cerrados: cerrados.count,
        total: total.count
      },
      promedios: {
        tomaMinutos: Math.round(avgToma.avg || 0),
        cierreMinutos: Math.round(avgCierre.avg || 0)
      },
      sla: {
        onTime: slaOnTime.count,
        late: slaLate.count
      },
      avgByPriority: avgByPriority.map(row => ({ nombre: row.nombre, avgMinutos: Math.round(row.avg) })),
      topMotivos: topMotivos.map(row => ({ ...row, avg_retraso_min: Math.round(row.avg_retraso_min || 0) })),
      delayedTickets,
      aging: ticketsAging.slice(0, 10), // Top 10 más viejos
      tecnicos,
      bi: {
        volumenCategoria,
        cargaTecnico,
        ticketsArea,
        tendenciaTiempo,
        slaTecnico
      }
    });

  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

export default router;
