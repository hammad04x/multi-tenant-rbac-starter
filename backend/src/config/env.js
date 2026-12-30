export const envConfig = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET || "dev_jwt_secret_change_in_prod",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
};

export default envConfig;
