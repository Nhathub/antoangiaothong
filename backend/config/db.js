const sql = require('mssql');
require('dotenv').config();

function buildConfig() {
  let server = process.env.DB_SERVER || 'localhost';
  let instanceName = process.env.DB_INSTANCE || '';

  // Hỗ trợ dạng DB_SERVER=HOST\INSTANCE trong .env
  if (!instanceName && server.includes('\\')) {
    const parts = server.split('\\');
    server = parts[0];
    instanceName = parts[1];
  }

  const options = {
    encrypt: process.env.DB_ENCRYPT !== 'false',
    trustServerCertificate: true,
    enableArithAbort: true,
  };

  if (instanceName) {
    options.instanceName = instanceName;
  }

  return {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server,
    database: process.env.DB_DATABASE,
    options,
  };
}

const config = buildConfig();

let pool;
let connecting;

async function connectDB() {
  if (pool) return pool;
  if (connecting) return connecting;

  connecting = sql.connect(config)
    .then((p) => {
      pool = p;
      console.log(`Database connected: ${config.server}${config.options.instanceName ? '\\' + config.options.instanceName : ''} / ${config.database}`);
      return pool;
    })
    .catch((err) => {
      console.error('Database connection failed:', err.message);
      throw err;
    })
    .finally(() => {
      connecting = null;
    });

  return connecting;
}

async function getPool() {
  if (!pool) {
    await connectDB();
  }
  if (!pool) {
    throw new Error('Database connection is not available');
  }
  return pool;
}

module.exports = { getPool, connectDB };
