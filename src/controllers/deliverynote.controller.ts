import type { NextFunction, Request, Response } from "express";
import { Client } from "../models/Client.js";
import { DeliveryNote } from "../models/DeliveryNote.js";
import { Project } from "../models/Project.js";
import { notificationService } from "../services/notification.service.js";
import { pdfService } from "../services/pdf.service.js";
import { AppError } from "../utils/AppError.js";

const getPagination = (query: Request["query"]) => {
  const page = Math.max(1, Number.parseInt(String(query.page || "1"), 10));
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(query.limit || "10"), 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const createDeliveryNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await Project.findOne({
      _id: req.body.project,
      company: req.user?.company,
      deleted: false
    });
    if (!project) {
      return next(AppError.badRequest("Project not found in your company"));
    }

    const client = await Client.findOne({
      _id: project.client,
      company: req.user?.company,
      deleted: false
    });
    if (!client) {
      return next(AppError.badRequest("Project client not found in your company"));
    }

    const deliveryNote = await DeliveryNote.create({
      ...req.body,
      workDate: new Date(req.body.workDate as string),
      user: req.user!._id,
      company: req.user!.company,
      client: client._id,
      project: project._id
    });
    notificationService.emit("deliverynote:new", {
      deliveryNoteId: deliveryNote._id,
      companyId: req.user!.company,
      createdBy: req.user!._id
    });

    return res.status(201).json({ ok: true, data: deliveryNote });
  } catch (error) {
    return next(error);
  }
};

export const listDeliveryNotes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const sort = (req.query.sort as string) || "-workDate";
    const filters: Record<string, unknown> = { company: req.user?.company, deleted: false };

    if (req.query.project) {
      filters.project = req.query.project;
    }
    if (req.query.client) {
      filters.client = req.query.client;
    }
    if (req.query.format) {
      filters.format = req.query.format;
    }
    if (typeof req.query.signed !== "undefined") {
      filters.signed = req.query.signed === "true";
    }
    if (req.query.from || req.query.to) {
      const workDate: { $gte?: Date; $lte?: Date } = {};
      if (req.query.from) {
        workDate.$gte = new Date(String(req.query.from));
      }
      if (req.query.to) {
        workDate.$lte = new Date(String(req.query.to));
      }
      filters.workDate = workDate;
    }

    const [items, totalItems] = await Promise.all([
      DeliveryNote.find(filters).sort(sort).skip(skip).limit(limit),
      DeliveryNote.countDocuments(filters)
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

export const getDeliveryNoteById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const note = await DeliveryNote.findOne({
      _id: req.params.id,
      company: req.user?.company,
      deleted: false
    })
      .populate("user", "email name lastName")
      .populate("client")
      .populate("project");

    if (!note) {
      return next(AppError.notFound("Delivery note not found"));
    }

    return res.json({ ok: true, data: note });
  } catch (error) {
    return next(error);
  }
};

export const getDeliveryNotePdf = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const note = await DeliveryNote.findOne({
      _id: req.params.id,
      company: req.user?.company,
      deleted: false
    })
      .populate("user", "email name lastName")
      .populate("client")
      .populate("project");

    if (!note) {
      return next(AppError.notFound("Delivery note not found"));
    }

    const noteUser = note.user as { _id?: { toString: () => string } } | undefined;
    const isOwner = noteUser?._id?.toString() === req.user?._id.toString();
    const isGuestInCompany = req.user?.role === "guest";
    if (!isOwner && !isGuestInCompany) {
      return next(AppError.forbidden("Only the owner or a guest user can download this PDF"));
    }

    const { pdfBuffer, relativePath } = await pdfService.generateAndSaveDeliveryNotePdf(note.toObject());
    if (note.pdfPath !== relativePath) {
      note.pdfPath = relativePath;
      await note.save();
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename=\"deliverynote-${note._id}.pdf\"`);
    return res.send(pdfBuffer);
  } catch (error) {
    return next(error);
  }
};

export const signDeliveryNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const note = await DeliveryNote.findOne({
      _id: req.params.id,
      company: req.user?.company,
      deleted: false
    });
    if (!note) {
      return next(AppError.notFound("Delivery note not found"));
    }
    if (note.signed) {
      return next(AppError.badRequest("Delivery note is already signed"));
    }

    note.signed = true;
    note.signedAt = new Date();
    note.signatureData = (req.body as { signatureData: string }).signatureData;
    const populatedNote = await DeliveryNote.findById(note._id)
      .populate("user", "email name lastName")
      .populate("client")
      .populate("project");

    if (!populatedNote) {
      return next(AppError.notFound("Delivery note not found"));
    }

    const { relativePath } = await pdfService.generateAndSaveDeliveryNotePdf({
      ...populatedNote.toObject(),
      signed: true,
      signedAt: note.signedAt,
      signatureData: note.signatureData
    });
    note.pdfPath = relativePath;
    await note.save();
    notificationService.emit("deliverynote:signed", {
      deliveryNoteId: note._id,
      companyId: req.user!.company,
      signedBy: req.user!._id
    });

    return res.json({ ok: true, data: note });
  } catch (error) {
    return next(error);
  }
};

export const deleteDeliveryNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const note = await DeliveryNote.findOne({
      _id: req.params.id,
      company: req.user?.company,
      deleted: false
    });
    if (!note) {
      return next(AppError.notFound("Delivery note not found"));
    }
    if (note.signed) {
      return next(AppError.badRequest("Signed delivery notes cannot be deleted"));
    }

    await DeliveryNote.findByIdAndDelete(note._id);
    return res.json({ ok: true, message: "Delivery note deleted successfully" });
  } catch (error) {
    return next(error);
  }
};
