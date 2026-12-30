import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../../config/prisma.js";
import { MESSAGES } from "../../common/constants/messages.js";
import {
  ConflictError,
  InternalServerError,
  UnauthorizedError,
} from "../../common/utils/CustomError.js";
import { decryptFrontendPassword, hashPassword } from "../../common/utils/crypto.util.js";

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new InternalServerError("JWT secret is not configured");
  }
  return process.env.JWT_SECRET;
};

const getTokenExpiry = () => process.env.JWT_EXPIRES_IN || "1d";

const formatAdminUser = (admin) => ({
  id: admin.id,
  name: admin.name,
  email: admin.email,
  role: "admin",
});

export const loginAdmin = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const admin = await prisma.admin.findFirst({
    where: {
      email: normalizedEmail,
      isDeleted: false,
    },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      isActive: true,
      failedLoginAttempts: true,
      isLoginBlocked: true,
    },
  });

  if (!admin || !admin.isActive) {
    throw new UnauthorizedError("Invalid email or password");
  }

  if (admin.isLoginBlocked) {
    throw new UnauthorizedError(MESSAGES.AUTH.ACCOUNT_LOCKED);
  }

  const plainPassword = decryptFrontendPassword(password);
  const isPasswordValid = await bcrypt.compare(plainPassword, admin.passwordHash);
  if (!isPasswordValid) {
    const nextAttempts = (admin.failedLoginAttempts || 0) + 1;
    const shouldLock = nextAttempts >= 5;

    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        failedLoginAttempts: nextAttempts,
        ...(shouldLock ? { isLoginBlocked: true, loginBlockedAt: new Date() } : {}),
      },
    });

    if (shouldLock) {
      throw new UnauthorizedError(MESSAGES.AUTH.ACCOUNT_LOCKED);
    }

    throw new UnauthorizedError(
      `Invalid email or password (${5 - nextAttempts} attempt(s) remaining)`
    );
  }

  if (admin.failedLoginAttempts > 0) {
    await prisma.admin.update({
      where: { id: admin.id },
      data: { failedLoginAttempts: 0, isLoginBlocked: false, loginBlockedAt: null },
    });
  }

  if (!isPasswordValid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const token = jwt.sign(
    {
      sub: admin.id,
      email: admin.email,
      role: "admin",
    },
    getJwtSecret(),
    {
      expiresIn: getTokenExpiry(),
    }
  );

  return {
    token,
    tokenType: "Bearer",
    expiresIn: getTokenExpiry(),
    user: formatAdminUser(admin),
  };
};

export const signupAdmin = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await prisma.admin.findUnique({
    where: { email: normalizedEmail },
  });

  if (existing) {
    throw new ConflictError(MESSAGES.AUTH.EMAIL_EXISTS);
  }

  const plainPassword = decryptFrontendPassword(password);
  const passwordHash = await hashPassword(plainPassword);

  const admin = await prisma.admin.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      createdBy: "self_signup",
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  const token = jwt.sign(
    {
      sub: admin.id,
      email: admin.email,
      role: "admin",
    },
    getJwtSecret(),
    {
      expiresIn: getTokenExpiry(),
    }
  );

  return {
    token,
    tokenType: "Bearer",
    expiresIn: getTokenExpiry(),
    user: formatAdminUser(admin),
  };
};

export const getProfile = async (adminId) => {
  const admin = await prisma.admin.findFirst({
    where: {
      id: adminId,
      isDeleted: false,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  if (!admin) {
    throw new UnauthorizedError("Admin not found");
  }

  return formatAdminUser(admin);
};
