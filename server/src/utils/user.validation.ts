import { z } from "zod";

export const updateProfileSchema = z
  .object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3)
      .max(20)
      .regex(
        /^[a-z0-9_]+$/,
        "Username can contain only letters, numbers and underscores",
      )
      .optional(),
    displayName: z.string().trim().min(2).max(40).optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.username !== undefined || data.displayName !== undefined,
    {
      message: "At least one profile field must be provided",
    },
  );

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

const currentPasswordSchema = z
  .string()
  .min(1, "Current password is required")
  .max(72, "Current password exceeds bcrypt's byte limit")
  .refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Current password exceeds bcrypt's 72-byte limit",
  );

const newPasswordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .max(72, "Password exceeds bcrypt's byte limit")
  .refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password exceeds bcrypt's 72-byte limit",
  );

export const changePasswordSchema = z
  .object({
    currentPassword: currentPasswordSchema,
    newPassword: newPasswordSchema,
  })
  .strict()
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must differ from current password",
    path: ["newPassword"],
  });

export const deleteAccountSchema = z
  .object({
    currentPassword: currentPasswordSchema,
    confirmation: z.literal("DELETE"),
  })
  .strict();

export const updateAvatarSchema = z
  .object({
    avatarUrl: z
      .string()
      .trim()
      .url("Please provide a valid avatar URL")
      .max(2048)
      .refine(
        (value) => {
          try {
            const url = new URL(value);
            return url.protocol === "https:" || url.protocol === "http:";
          } catch {
            return false;
          }
        },
        {
          message: "Avatar URL must use HTTP or HTTPS",
        },
      ),
  })
  .strict();
