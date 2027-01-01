/**
 * src/common/errors/errorHandler.js
 * Global Express error-handling middleware.
 * Must be registered LAST in app.js (after all routes).
 *
 * Distinguishes between:
 *  - Operational errors (AppError) → send structured JSON response
 *  - Programmer errors (unexpected) → log and send generic 500
 */
import { AppError } from './AppError.js';

/**
 * 404 handler — call this for any unmatched route.
 */
export function notFoundHandler(req, res, next) {
  next(new AppError(`Route '${req.originalUrl}' không tồn tại.`, 404));
}

/**
 * Global error handler middleware.
 * Express identifies it as error middleware because it has 4 params (err, req, res, next).
 */
export function globalErrorHandler(err, req, res, next) {
  // Determine status code and message
  const statusCode = err.statusCode || 500;
  const isOperational = err.isOperational || false;
  const isDatabaseError = Boolean(err.sqlState || err.sqlMessage || err.sql || (err.code && String(err.code).startsWith('ER_')));

  // Lỗi 404: Route không tồn tại (thường do bot trên internet quét /v2/, /.env hoặc gõ sai URL)
  // Chỉ cảnh báo nhẹ, không in cả đống stack trace đỏ rực làm rối log
  if (statusCode === 404) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`⚠️ [404 Not Found] ${req.method} ${req.originalUrl}`);
    }
    return res.status(404).json({
      success: false,
      error: err.message
    });
  }

  // Never leak raw SQL/DB schema details to clients (even in development)
  if (isDatabaseError) {
    console.error('🔴 [DB ERROR]', { code: err.code, sqlState: err.sqlState, message: err.message });
    return res.status(500).json({
      success: false,
      error: 'Lỗi xử lý cơ sở dữ liệu. Vui lòng thử lại sau.'
    });
  }

  // Operational errors (validation, bad request, forbidden, etc.):
  // Chỉ trả thông điệp an toàn, tuyệt đối KHÔNG trả stack trace / đường dẫn nội bộ ra HTTP response
  if (isOperational) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`⚠️ [${statusCode}] ${req.method} ${req.originalUrl} — ${err.message}`);
    }
    return res.status(statusCode).json({
      success: false,
      error: err.message
    });
  }

  // Unexpected programmer error: log chi tiết ở server (dev log full stack, prod log message)
  // và chỉ trả thông báo chung cho client, không lộ stack trace hay đường dẫn server
  if (process.env.NODE_ENV === 'development') {
    console.error('🔴 [UNEXPECTED ERROR]', err);
  } else {
    console.error('🔴 [UNEXPECTED ERROR]', err.message);
  }
  return res.status(500).json({
    success: false,
    error: 'Lỗi hệ thống nội bộ. Vui lòng thử lại sau.'
  });
}
