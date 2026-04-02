const { pool } = require('../db');

// 计算油耗（满油对齐法）
async function calcConsumption(currentMileage, fuelQty, isFull, vehicle) {
  const result = await pool.query(
    'SELECT * FROM records WHERE vehicle = $1 ORDER BY mileage DESC',
    [vehicle]
  );
  
  const rows = result.rows;
  if (rows.length === 0) {
    return { tripDistance: null, consumption: null };
  }
  
  let prevFullMileage = null;
  let fuelSinceLastFull = fuelQty;
  let lastMileage = null;
  
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (lastMileage === null) {
      lastMileage = parseFloat(row.mileage);
    }
    
    if (prevFullMileage === null) {
      if (row.is_full) {
        prevFullMileage = parseFloat(row.mileage);
        break;
      } else {
        fuelSinceLastFull += parseFloat(row.fuel_qty);
      }
    }
  }
  
  const tripDistance = (lastMileage && currentMileage > lastMileage) 
    ? (currentMileage - lastMileage) 
    : null;
  
  let consumption = null;
  if (isFull && prevFullMileage !== null) {
    const distInterval = currentMileage - prevFullMileage;
    if (distInterval > 0) {
      consumption = (fuelSinceLastFull / distInterval) * 100;
    }
  }
  
  return { tripDistance, consumption };
}

// 新增记录
async function addRecord(data) {
  const id = Date.now().toString();
  const price = parseFloat(data.price);
  const amount = parseFloat(data.amount);
  const fuelQty = amount / price;
  const mileage = parseFloat(data.mileage);
  const isFull = data.isFull === true || data.isFull === 'true' || data.isFull === 'TRUE';
  const vehicleName = (data.vehicle || '默认车辆').trim();
  
  const { tripDistance, consumption } = await calcConsumption(
    mileage, fuelQty, isFull, vehicleName
  );
  
  const costPerKm = (tripDistance && tripDistance > 0) ? (amount / tripDistance) : null;
  
  await pool.query(
    `INSERT INTO records (id, date, vehicle, mileage, amount, price, fuel_qty, is_full, 
     consumption, trip_distance, cost_per_km, note, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [id, data.date, vehicleName, mileage, amount, price, 
     parseFloat(fuelQty.toFixed(2)), isFull,
     consumption !== null ? parseFloat(consumption.toFixed(2)) : null,
     tripDistance !== null ? parseFloat(tripDistance.toFixed(1)) : null,
     costPerKm !== null ? parseFloat(costPerKm.toFixed(3)) : null,
     data.note || '', data.imageUrl || '']
  );
  
  return {
    id, isFull, fuelQty: fuelQty.toFixed(2),
    consumption: consumption !== null ? consumption.toFixed(2) : null,
    tripDistance: tripDistance !== null ? tripDistance.toFixed(1) : null
  };
}

// 获取记录
async function getRecords(vehicle) {
  let query = 'SELECT * FROM records';
  const params = [];
  
  if (vehicle && vehicle !== 'all') {
    query += ' WHERE vehicle = $1';
    params.push(vehicle);
  }
  
  query += ' ORDER BY date DESC, mileage DESC';
  
  const result = await pool.query(query, params);
  
  const vehicles = await pool.query(
    'SELECT DISTINCT vehicle FROM records ORDER BY vehicle'
  );
  
  return {
    records: result.rows.map(r => ({
      id: r.id,
      date: r.date.toISOString().split('T')[0],
      vehicle: r.vehicle,
      mileage: parseFloat(r.mileage),
      amount: parseFloat(r.amount),
      price: parseFloat(r.price),
      fuelQty: parseFloat(r.fuel_qty),
      isFull: r.is_full,
      consumption: r.consumption ? parseFloat(r.consumption) : null,
      tripDistance: r.trip_distance ? parseFloat(r.trip_distance) : null,
      costPerKm: r.cost_per_km ? parseFloat(r.cost_per_km) : null,
      note: r.note || '',
      imageUrl: r.image_url || ''
    })),
    vehicles: vehicles.rows.map(r => r.vehicle)
  };
}

// 更新记录
async function updateRecord(id, data) {
  const fuelQty = parseFloat(data.amount) / parseFloat(data.price);
  const isFull = data.isFull === true || data.isFull === 'true' || data.isFull === 'TRUE';
  
  const result = await pool.query(
    `UPDATE records SET date=$1, vehicle=$2, mileage=$3, amount=$4, 
     price=$5, fuel_qty=$6, is_full=$7, note=$8 WHERE id=$9`,
    [data.date, data.vehicle || '默认车辆', parseFloat(data.mileage),
     parseFloat(data.amount), parseFloat(data.price),
     parseFloat(fuelQty.toFixed(2)), isFull, data.note || '', id]
  );
  
  return result.rowCount > 0;
}

// 删除记录
async function deleteRecord(id) {
  const result = await pool.query('DELETE FROM records WHERE id=$1', [id]);
  return result.rowCount > 0;
}

// 计算统计数据
function calcStats(records) {
  if (!records.length) {
    return {
      totalAmount: '0.00', totalFuel: '0.00',
      avgConsumption: '--', totalDistance: '0',
      recordCount: 0, trend: []
    };
  }
  
  const totalAmount = records.reduce((s, r) => s + r.amount, 0);
  const totalFuel = records.reduce((s, r) => s + r.fuelQty, 0);
  const cons = records.filter(r => r.consumption !== null).map(r => r.consumption);
  const avg = cons.length ? cons.reduce((a, b) => a + b, 0) / cons.length : null;
  const miles = records.map(r => r.mileage).filter(m => m > 0);
  const dist = miles.length > 1 ? Math.max(...miles) - Math.min(...miles) : 0;
  
  const trend = records
    .filter(r => r.consumption !== null)
    .slice(0, 12)
    .reverse()
    .map(r => ({
      date: r.date,
      consumption: r.consumption,
      mileage: r.mileage,
      amount: r.amount
    }));
  
  return {
    totalAmount: totalAmount.toFixed(2),
    totalFuel: totalFuel.toFixed(2),
    avgConsumption: avg ? avg.toFixed(2) : '--',
    totalDistance: dist.toFixed(0),
    recordCount: records.length,
    trend
  };
}

// 计算透视数据
function calcPivot(records) {
  if (!records.length) return null;
  
  const byMonth = {};
  records.forEach(r => {
    const m = r.date.substring(0, 7);
    if (!byMonth[m]) {
      byMonth[m] = { month: m, amount: 0, fuelQty: 0, count: 0, cons: [], dist: 0 };
    }
    byMonth[m].amount += r.amount;
    byMonth[m].fuelQty += r.fuelQty;
    byMonth[m].count += 1;
    if (r.consumption) byMonth[m].cons.push(r.consumption);
    if (r.tripDistance) byMonth[m].dist += r.tripDistance;
  });
  
  const monthList = Object.values(byMonth)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(m => ({
      month: m.month,
      amount: parseFloat(m.amount.toFixed(2)),
      fuelQty: parseFloat(m.fuelQty.toFixed(2)),
      count: m.count,
      avgConsumption: m.cons.length 
        ? parseFloat((m.cons.reduce((a, b) => a + b, 0) / m.cons.length).toFixed(2)) 
        : null,
      totalDistance: parseFloat(m.dist.toFixed(1))
    }));
  
  const priceTrend = records.slice(0, 20).reverse().map(r => ({
    date: r.date,
    price: r.price
  }));
  
  const cr = records.filter(r => r.consumption !== null);
  const best = cr.length 
    ? cr.reduce((a, b) => a.consumption < b.consumption ? a : b)
    : null;
  const worst = cr.length
    ? cr.reduce((a, b) => a.consumption > b.consumption ? a : b)
    : null;
  
  const last2 = monthList.slice(-2);
  let momChange = null;
  if (last2.length === 2 && last2[0].avgConsumption && last2[1].avgConsumption) {
    momChange = parseFloat((last2[1].avgConsumption - last2[0].avgConsumption).toFixed(2));
  }
  
  return {
    monthList,
    recentMonths: monthList.slice(-6),
    priceTrend,
    best: best ? { date: best.date, consumption: best.consumption } : null,
    worst: worst ? { date: worst.date, consumption: worst.consumption } : null,
    momChange
  };
}

// 检查维护提醒
async function checkReminder(mileage, vehicle) {
  const result = await pool.query(
    'SELECT * FROM maintenance WHERE vehicle = $1',
    [vehicle || '默认车辆']
  );
  
  const lastMaint = result.rows[0];
  const lastMileage = lastMaint ? parseFloat(lastMaint.last_mileage) : 0;
  const intv = parseInt(process.env.REMINDER_INTERVAL || 5000);
  
  if (mileage - lastMileage >= intv) {
    return [{
      message: `里程 ${Math.round(mileage).toLocaleString()} km，距上次保养已行驶 ${Math.round(mileage - lastMileage).toLocaleString()} km，建议检查！`
    }];
  }
  return [];
}

// 确认维护
async function confirmMaintenance(vehicle) {
  const result = await pool.query(
    `INSERT INTO maintenance (vehicle, last_mileage, updated_at)
     VALUES ($1, (SELECT MAX(mileage) FROM records WHERE vehicle = $1), CURRENT_TIMESTAMP)
     ON CONFLICT (vehicle) DO UPDATE SET
     last_mileage = (SELECT MAX(mileage) FROM records WHERE vehicle = $1),
     updated_at = CURRENT_TIMESTAMP`,
    [vehicle || '默认车辆']
  );
  return result.rowCount > 0;
}

module.exports = {
  addRecord, getRecords, updateRecord, deleteRecord,
  calcStats, calcPivot, checkReminder, confirmMaintenance
};
