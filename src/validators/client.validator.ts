import { z } from "zod";

const addressSchema = z.object({
  street: z.string().trim().min(1),
  number: z.string().trim().min(1),
  postal: z.string().trim().min(1),
  city: z.string().trim().min(1),
  province: z.string().trim().min(1)
});

export const createClientSchema = z.object({
  name: z.string().trim().min(2),
  cif: z.string().trim().min(5).transform((value) => value.toUpperCase()),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().min(3).optional().or(z.literal("")),
  address: addressSchema
});

export const updateClientSchema = createClientSchema.partial();
