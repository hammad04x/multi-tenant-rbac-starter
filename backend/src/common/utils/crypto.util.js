import CryptoJS from "crypto-js";
import bcrypt from "bcryptjs";

const FRONTEND_ENCRYPTION_KEY =
  process.env.FRONTEND_ENCRYPTION_KEY || "W7mK9xP2QvL8nR5dY1cT6hJ4eF3aZ8uN";

export const decryptFrontendPassword = (cipherText) => {
  if (!cipherText) return cipherText;
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, FRONTEND_ENCRYPTION_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    return decrypted || cipherText;
  } catch {
    return cipherText;
  }
};

export const hashPassword = async (plainPassword) => {
  return bcrypt.hash(plainPassword, 10);
};

export const comparePassword = async (plainPassword, hash) => {
  return bcrypt.compare(plainPassword, hash);
};
