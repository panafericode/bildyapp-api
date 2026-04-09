import { z } from "zod";

const addressSchema = z.object({
  street: z.string().trim().min(1),
  number: z.string().trim().min(1),
  postal: z.string().trim().min(1),
  city: z.string().trim().min(1),
  province: z.string().trim().min(1)
});

export const registerSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(8)
});

export const validationSchema = z.object({
  code: z.string().regex(/^\d{6}$/)
});

export const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(8)
});

export const personalDataSchema = z.object({
  name: z.string().trim().min(2),
  lastName: z.string().trim().min(2),
  nif: z.string().trim().min(5),
  address: addressSchema.optional()
});

export const companySchema = z
  .object({
    isFreelance: z.boolean(),
    name: z.string().trim().min(2).optional(),
    cif: z.string().trim().min(5).transform((value) => value.toUpperCase()).optional(),
    address: addressSchema.optional()
  })
  .superRefine((data, ctx) => {
    // For non-freelance onboarding, company data must be explicitly provided.
    if (!data.isFreelance) {
      if (!data.name) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Company name is required when isFreelance is false",
          path: ["name"]
        });
      }
      if (!data.cif) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Company CIF is required when isFreelance is false",
          path: ["cif"]
        });
      }
      if (!data.address) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Company address is required when isFreelance is false",
          path: ["address"]
        });
      }
    }
  });

export const refreshSchema = z.object({
  refreshToken: z.string().min(1)
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(8),
    newPassword: z.string().min(8)
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"]
  });

export const inviteSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(8),
  name: z.string().trim().min(2),
  lastName: z.string().trim().min(2),
  nif: z.string().trim().min(5)
});
