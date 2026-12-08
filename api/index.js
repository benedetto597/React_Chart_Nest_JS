'use strict';

// Static require ensures Vercel Node File Trace bundles the pg driver loaded dynamically by TypeORM.
require('../backend/node_modules/pg');
const serverless = require('../backend/dist/serverless');
const handler = serverless.handler || serverless.default || serverless;

module.exports = async (req, res) => {
  return handler(req, res);
};
