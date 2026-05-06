import type { NextFunction, Request, Response } from "express";
import { Client } from "../models/Client.js";
import { notificationService } from "../services/notification.service.js";
import { AppError } from "../utils/AppError.js";

const getPagination = (query: Request["query"]) => {
  const page = Math.max(1, Number.parseInt(String(query.page || "1"), 10));
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(query.limit || "10"), 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const createClient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user?.company) {
      return next(AppError.badRequest("User does not have an associated company"));
    }

    const exists = await Client.findOne({
      company: req.user.company,
      cif: req.body.cif as string,
      deleted: false
    });
    if (exists) {
      return next(AppError.conflict("Client with the same CIF already exists"));
    }

    const client = await Client.create({
      ...req.body,
      user: req.user._id,
      company: req.user.company
    });
    notificationService.emit("client:new", {
      clientId: client._id,
      companyId: req.user.company,
      createdBy: req.user._id
    });

    return res.status(201).json({ ok: true, data: client });
  } catch (error) {
    return next(error);
  }
};

export const updateClient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const client = await Client.findOne({ _id: id, company: req.user?.company, deleted: false });
    if (!client) {
      return next(AppError.notFound("Client not found"));
    }

    const body = req.body as { cif?: string };
    if (body.cif && body.cif !== client.cif) {
      const duplicate = await Client.findOne({
        _id: { $ne: client._id },
        company: req.user?.company,
        cif: body.cif
      });
      if (duplicate) {
        return next(AppError.conflict("Client with the same CIF already exists"));
      }
    }

    Object.assign(client, req.body);
    await client.save();
    return res.json({ ok: true, data: client });
  } catch (error) {
    return next(error);
  }
};

export const listClients = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const sort = (req.query.sort as string) || "-createdAt";
    const filters: Record<string, unknown> = { company: req.user?.company, deleted: false };

    if (req.query.name) {
      filters.name = { $regex: req.query.name, $options: "i" };
    }

    const [items, totalItems] = await Promise.all([
      Client.find(filters).sort(sort).skip(skip).limit(limit),
      Client.countDocuments(filters)
    ]);

    return res.json({
      ok: true,
      data: items,
      pagination: {
        totalItems,
        totalPages: Math.ceil(totalItems / limit) || 1,
        currentPage: page,
        limit
      }
    });
  } catch (error) {
    return next(error);
  }
};

export const getClientById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const client = await Client.findOne({
      _id: req.params.id,
      company: req.user?.company,
      deleted: false
    });
    if (!client) {
      return next(AppError.notFound("Client not found"));
    }
    return res.json({ ok: true, data: client });
  } catch (error) {
    return next(error);
  }
};

export const deleteClient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const client = await Client.findOne({ _id: req.params.id, company: req.user?.company });
    if (!client) {
      return next(AppError.notFound("Client not found"));
    }

    const isSoft = req.query.soft === "true";
    if (isSoft) {
      client.deleted = true;
      await client.save();
    } else {
      await Client.findByIdAndDelete(client._id);
    }

    return res.json({ ok: true, message: `Client ${isSoft ? "archived" : "deleted"} successfully` });
  } catch (error) {
    return next(error);
  }
};

export const listArchivedClients = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await Client.find({ company: req.user?.company, deleted: true }).sort("-updatedAt");
    return res.json({ ok: true, data: items });
  } catch (error) {
    return next(error);
  }
};

export const restoreClient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const client = await Client.findOne({
      _id: req.params.id,
      company: req.user?.company,
      deleted: true
    });
    if (!client) {
      return next(AppError.notFound("Archived client not found"));
    }

    client.deleted = false;
    await client.save();
    return res.json({ ok: true, data: client });
  } catch (error) {
    return next(error);
  }
};
