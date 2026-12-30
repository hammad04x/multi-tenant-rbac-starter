import CryptoJS from "crypto-js";

const ENCRYPTION_KEY =
  process.env.NEXT_PUBLIC_FRONTEND_ENCRYPTION_KEY || "W7mK9xP2QvL8nR5dY1cT6hJ4eF3aZ8uN";

export const encryptPassword = (plainTextPassword) => {
  if (!plainTextPassword) return plainTextPassword;
  try {
    return CryptoJS.AES.encrypt(plainTextPassword, ENCRYPTION_KEY).toString();
  } catch {
    return plainTextPassword;
  }
};
