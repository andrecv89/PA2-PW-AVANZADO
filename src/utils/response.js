/**
 * Utilidades para respuestas JSON consistentes
 */

const sendSuccess = (res, statusCode = 200, message = 'OK', data = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

const sendError = (res, statusCode = 500, message = 'Error interno del servidor') => {
  return res.status(statusCode).json({ success: false, message });
};

module.exports = { sendSuccess, sendError };
