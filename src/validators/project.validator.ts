import { z } from "zod";

const addressSchema = z.object({
  street: z.string().trim().min(1),
  number: z.string().trim().min(1),
  postal: z.string().trim().min(1),
  city: z.string().trim().min(1),
  province: z.string().trim().min(1)
});

export const createProjectSchema = z.object({
  client: z.string().trim().min(1),
  name: z.string().trim().min(2),
  projectCode: z.string().trim().min(2).transform((value) => value.toUpperCase()),
  address: addressSchema,
  email: z.string().trim().email().optional().or(z.literal("")),
  notes: z.string().trim().optional().or(z.literal("")),
  active: z.boolean().optional()
});

export const updateProjectSchema = createProjectSchema.partial();
