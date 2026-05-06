import { z } from "zod";

const workerSchema = z.object({
  name: z.string().trim().min(1),
  hours: z.number().min(0)
});

export const createDeliveryNoteSchema = z
  .object({
    project: z.string().trim().min(1),
    format: z.enum(["material", "hours"]),
    description: z.string().trim().min(1),
    workDate: z.string().datetime().or(z.coerce.date().transform((date) => date.toISOString())),
    material: z.string().trim().optional().or(z.literal("")),
    quantity: z.number().min(0).optional(),
    unit: z.string().trim().optional().or(z.literal("")),
    hours: z.number().min(0).optional(),
    workers: z.array(workerSchema).optional()
  })
  .superRefine((data, ctx) => {
    if (data.format === "material") {
      if (!data.material) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "material is required when format is material",
          path: ["material"]
        });
      }
      if (typeof data.quantity !== "number") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "quantity is required when format is material",
          path: ["quantity"]
        });
      }
      if (!data.unit) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "unit is required when format is material",
          path: ["unit"]
        });
      }
    }
    if (data.format === "hours") {
      if (typeof data.hours !== "number" && (!data.workers || data.workers.length === 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "hours or workers are required when format is hours",
          path: ["hours"]
        });
      }
    }
  });

export const signDeliveryNoteSchema = z.object({
  signatureData: z.string().trim().min(10)
});
