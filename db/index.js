const { Pool } = require('pg');

// 数据库连接池
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// 初始化数据库表
async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS records (
        id VARCHAR(50) PRIMARY KEY,
        date DATE NOT NULL,
        vehicle VARCHAR(100) NOT NULL DEFAULT '默认车辆',
        mileage DECIMAL(10,2) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        fuel_qty DECIMAL(10,2) NOT NULL,
        is_full BOOLEAN NOT NULL DEFAULT true,
        consumption DECIMAL(10,2),
        trip_distance DECIMAL(10,2),
        cost_per_km DECIMAL(10,3),
        note TEXT,
        image_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE INDEX IF NOT EXISTS idx_vehicle ON records(vehicle);
      CREATE INDEX IF NOT EXISTS idx_date ON records(date);
    `);
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS maintenance (
        vehicle VARCHAR(100) PRIMARY KEY,
        last_mileage DECIMAL(10,2) NOT NULL DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ 数据库初始化完成');
  } finally {
    client.release();
  }
}

module.exports = { pool, initDatabase };
