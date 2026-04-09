import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config/index.js";
import { Company } from "../models/Company.js";
import { User } from "../models/User.js";
import { notificationService } from "../services/notification.service.js";
import { AppError } from "../utils/AppError.js";

const buildAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, config.jwtAccessSecret, {
    expiresIn: config.jwtAccessExpires
  });

const buildRefreshToken = (user) =>
  jwt.sign({ sub: user._id.toString(), type: "refresh" }, config.jwtRefreshSecret, {
    expiresIn: config.jwtRefreshExpires
  });

export const registerUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const existing = await User.findOne({ email, deleted: false });
    if (existing) {
      return next(AppError.conflict("Email already registered"));
    }

    const verificationCode = String(Math.floor(100000 + Math.random() * 900000));
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password: hashedPassword,
      verificationCode,
      verificationAttempts: 3,
      role: "admin",
      status: "pending"
    });

    const accessToken = buildAccessToken(user);
    const refreshToken = buildRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();

    notificationService.emit("user:registered", { userId: user._id, email: user.email });

    return res.status(201).json({
      ok: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          status: user.status,
          role: user.role
        },
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    return next(error);
  }
};

export const validateUserEmail = async (req, res, next) => {
  try {
    const { code } = req.body;
    const user = req.user;

    if (user.verificationAttempts <= 0) {
      return next(AppError.tooManyRequests("Verification attempts exhausted"));
    }

    if (user.verificationCode !== code) {
      user.verificationAttempts -= 1;
      await user.save();
      if (user.verificationAttempts <= 0) {
        return next(AppError.tooManyRequests("Verification attempts exhausted"));
      }
      return next(AppError.badRequest("Invalid verification code"));
    }

    user.status = "verified";
    user.verificationCode = "";
    await user.save();

    notificationService.emit("user:verified", { userId: user._id, email: user.email });

    return res.json({ ok: true, message: "User verified successfully" });
  } catch (error) {
    return next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, deleted: false });
    if (!user) {
      return next(AppError.unauthorized("Invalid credentials"));
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return next(AppError.unauthorized("Invalid credentials"));
    }

    const accessToken = buildAccessToken(user);
    const refreshToken = buildRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();

    return res.json({
      ok: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          status: user.status,
          role: user.role
        },
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    return next(error);
  }
};

export const updatePersonalData = async (req, res, next) => {
  try {
    const user = req.user;
    user.name = req.body.name;
    user.lastName = req.body.lastName;
    user.nif = req.body.nif;
    if (req.body.address) {
      user.address = req.body.address;
    }
    await user.save();

    return res.json({ ok: true, data: user });
  } catch (error) {
    return next(error);
  }
};

export const upsertCompany = async (req, res, next) => {
  try {
    const user = req.user;
    const { isFreelance } = req.body;
    let companyData;

    if (isFreelance) {
      companyData = {
        name: `${user.name} ${user.lastName}`.trim() || user.email,
        cif: user.nif,
        address: user.address || {},
        isFreelance: true
      };
    } else {
      companyData = req.body;
    }

    if (!companyData.cif) {
      return next(AppError.badRequest("CIF is required for company assignment"));
    }

    const cif = companyData.cif.toUpperCase();
    let company = await Company.findOne({ cif, deleted: false });

    if (!company) {
      company = await Company.create({
        owner: user._id,
        name: companyData.name,
        cif,
        address: companyData.address || {},
        isFreelance: Boolean(companyData.isFreelance)
      });
      user.role = "admin";
    } else {
      user.role = "guest";
    }

    user.company = company._id;
    await user.save();

    return res.json({ ok: true, data: { user, company } });
  } catch (error) {
    return next(error);
  }
};

export const uploadCompanyLogo = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user.company) {
      return next(AppError.badRequest("User does not have an associated company"));
    }

    if (!req.file) {
      return next(AppError.badRequest("Logo image is required"));
    }

    const company = await Company.findById(user.company);
    if (!company || company.deleted) {
      return next(AppError.notFound("Company not found"));
    }

    company.logo = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    await company.save();

    return res.json({ ok: true, data: company });
  } catch (error) {
    return next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("company");
    return res.json({ ok: true, data: user });
  } catch (error) {
    return next(error);
  }
};

export const refreshSession = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const payload = jwt.verify(refreshToken, config.jwtRefreshSecret);
    if (payload.type !== "refresh") {
      return next(AppError.unauthorized("Invalid refresh token"));
    }

    const user = await User.findById(payload.sub);
    if (!user || user.deleted) {
      return next(AppError.unauthorized("Invalid refresh token"));
    }

    if (user.refreshToken !== refreshToken) {
      return next(AppError.unauthorized("Invalid refresh token"));
    }

    const accessToken = buildAccessToken(user);
    return res.json({ ok: true, data: { accessToken } });
  } catch (_error) {
    return next(AppError.unauthorized("Invalid or expired refresh token"));
  }
};

export const logoutUser = async (req, res, next) => {
  try {
    const user = req.user;
    user.refreshToken = "";
    await user.save();
    return res.json({ ok: true, message: "Logout successful" });
  } catch (error) {
    return next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = req.user;
    const isSoft = req.query.soft === "true";

    if (isSoft) {
      user.deleted = true;
      await user.save();
    } else {
      await User.findByIdAndDelete(user._id);
    }

    notificationService.emit("user:deleted", { userId: user._id, email: user.email, isSoft });
    return res.json({ ok: true, message: `User ${isSoft ? "soft " : ""}deleted` });
  } catch (error) {
    return next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = req.user;

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return next(AppError.unauthorized("Current password is incorrect"));
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    return res.json({ ok: true, message: "Password updated successfully" });
  } catch (error) {
    return next(error);
  }
};

export const inviteUser = async (req, res, next) => {
  try {
    const inviter = req.user;
    if (!inviter.company) {
      return next(AppError.badRequest("Admin user must belong to a company"));
    }

    const { email, password, name, lastName, nif } = req.body;
    const existing = await User.findOne({ email, deleted: false });
    if (existing) {
      return next(AppError.conflict("Email already registered"));
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = String(Math.floor(100000 + Math.random() * 900000));

    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      lastName,
      nif,
      company: inviter.company,
      role: "guest",
      status: "pending",
      verificationCode,
      verificationAttempts: 3
    });

    notificationService.emit("user:invited", {
      invitedUserId: user._id,
      companyId: inviter.company,
      invitedBy: inviter._id
    });

    return res.status(201).json({ ok: true, data: user });
  } catch (error) {
    return next(error);
  }
};
