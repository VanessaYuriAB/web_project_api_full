const winston = require('winston');
const expressWinston = require('express-winston');

const isProduction = process.env.NODE_ENV === 'production';

// 'transposts' é um array no qual podemos escrever outros destinos para os logs, que podem ser gravados no console ou em serviço de análise de terceiros

// 'format' é responsável pelo formato do registro de log

// Transportes para requisições
const requestTransports = isProduction
  ? [new winston.transports.Console()]
  : [new winston.transports.File({ filename: 'request.log' })];

// Transportes para erros
const errorTransports = isProduction
  ? [new winston.transports.Console()]
  : [new winston.transports.File({ filename: 'error.log' })];

// ---------------------------
// Registrador de requisições
// ---------------------------

const requestLogger = expressWinston.logger({
  transports: requestTransports,

  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(),
  ),
});

// ---------------------
// Registrados de erros
// ---------------------

const errorLogger = expressWinston.errorLogger({
  transports: errorTransports,

  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(),
  ),
});

module.exports = {
  requestLogger,
  errorLogger,
};
