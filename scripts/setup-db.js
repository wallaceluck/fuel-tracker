const { pool, initDatabase } = require('../db');

async function setup() {
  console.log('🚀 初始化数据库...');
  try {
    await initDatabase();
    console.log('✅ 数据库初始化完成！');
    process.exit(0);
  } catch (e) {
    console.error('❌ 初始化失败:', e.message);
    process.exit(1);
  }
}

setup();
