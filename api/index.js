'use strict';

require('../backend/node_modules/reflect-metadata');
require('../backend/node_modules/pg');

let handlerPromise = null;

function getHandler() {
  if (!handlerPromise) {
    handlerPromise = import('../backend/dist/serverless.js')
      .then((m) => m.default)
      .catch((err) => {
        handlerPromise = null;
        throw err;
      });
  }
  return handlerPromise;
}

module.exports = async (req, res) => {
  try {
    const handler = await getHandler();
    return await handler(req, res);
  } catch (err) {
    console.error('Serverless handler error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({ statusCode: 500, message: 'Internal server error' }),
      );
    }
  }
};
