export const sendSuccess = (res, data = {}, message = "Success", status = 200, options = {}) => {
  return res.status(status).json({
    success: true,
    statusCode: status,
    message,
    data,
    ...options,
  });
};

export const sendError = (res, message = "Something went wrong", status = 500, errors = null) => {
  return res.status(status).json({
    success: false,
    statusCode: status,
    message,
    ...(errors && { errors }),
  });
};
