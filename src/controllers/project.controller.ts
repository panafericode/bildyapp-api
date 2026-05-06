import type { NextFunction, Request, Response } from "express";
import { Client } from "../models/Client.js";
import { Project } from "../models/Project.js";
import { notificationService } from "../services/notification.service.js";
import { AppError } from "../utils/AppError.js";

const getPagination = (query: Request["query"]) => {
  const page = Math.max(1, Number.parseInt(String(query.page || "1"), 10));
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(query.limit || "10"), 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const createProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user?.company) {
      return next(AppError.badRequest("User does not have an associated company"));
    }

    const client = await Client.findOne({
      _id: req.body.client,
      company: req.user.company,
      deleted: false
    });
    if (!client) {
      return next(AppError.badRequest("Client does not exist in your company"));
    }

    const exists = await Project.findOne({
      company: req.user.company,
      projectCode: req.body.projectCode,
      deleted: false
    });
    if (exists) {
      return next(AppError.conflict("Project with the same code already exists"));
    }

    const project = await Project.create({
      ...req.body,
      user: req.user._id,
      company: req.user.company
    });
    notificationService.emit("project:new", {
      projectId: project._id,
      companyId: req.user.company,
      createdBy: req.user._id
    });

    return res.status(201).json({ ok: true, data: project });
  } catch (error) {
    return next(error);
  }
};

export const updateProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const project = await Project.findOne({ _id: id, company: req.user?.company, deleted: false });
    if (!project) {
      return next(AppError.notFound("Project not found"));
    }

    const body = req.body as { client?: string; projectCode?: string };
    if (body.client) {
      const client = await Client.findOne({
        _id: body.client,
        company: req.user?.company,
        deleted: false
      });
      if (!client) {
        return next(AppError.badRequest("Client does not exist in your company"));
      }
    }

    if (body.projectCode && body.projectCode !== project.projectCode) {
      const duplicate = await Project.findOne({
        _id: { $ne: project._id },
        company: req.user?.company,
        projectCode: body.projectCode
      });
      if (duplicate) {
        return next(AppError.conflict("Project with the same code already exists"));
      }
    }

    Object.assign(project, req.body);
    await project.save();
    return res.json({ ok: true, data: project });
  } catch (error) {
    return next(error);
  }
};

export const listProjects = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const sort = (req.query.sort as string) || "-createdAt";
    const filters: Record<string, unknown> = { company: req.user?.company, deleted: false };

    if (req.query.client) {
      filters.client = req.query.client;
    }
    if (req.query.name) {
      filters.name = { $regex: req.query.name, $options: "i" };
    }
    if (typeof req.query.active !== "undefined") {
      filters.active = req.query.active === "true";
    }

    const [items, totalItems] = await Promise.all([
      Project.find(filters).sort(sort).skip(skip).limit(limit).populate("client"),
      Project.countDocuments(filters)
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

export const getProjectById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      company: req.user?.company,
      deleted: false
    }).populate("client");
    if (!project) {
      return next(AppError.notFound("Project not found"));
    }
    return res.json({ ok: true, data: project });
  } catch (error) {
    return next(error);
  }
};

export const deleteProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, company: req.user?.company });
    if (!project) {
      return next(AppError.notFound("Project not found"));
    }

    const isSoft = req.query.soft === "true";
    if (isSoft) {
      project.deleted = true;
      await project.save();
    } else {
      await Project.findByIdAndDelete(project._id);
    }

    return res.json({ ok: true, message: `Project ${isSoft ? "archived" : "deleted"} successfully` });
  } catch (error) {
    return next(error);
  }
};

export const listArchivedProjects = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await Project.find({ company: req.user?.company, deleted: true })
      .sort("-updatedAt")
      .populate("client");
    return res.json({ ok: true, data: items });
  } catch (error) {
    return next(error);
  }
};

export const restoreProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      company: req.user?.company,
      deleted: true
    });
    if (!project) {
      return next(AppError.notFound("Archived project not found"));
    }

    project.deleted = false;
    await project.save();
    return res.json({ ok: true, data: project });
  } catch (error) {
    return next(error);
  }
};
