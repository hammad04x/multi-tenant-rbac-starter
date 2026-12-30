const methodNotAllowed = (req, res) => {
  return res.status(405).json({
    success: false,
    statusCode: 405,
    message: `Method ${req.method} not allowed on ${req.baseUrl}${req.path}`,
  });
};

export { methodNotAllowed };
