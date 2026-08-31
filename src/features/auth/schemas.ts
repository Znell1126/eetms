import { z } from "zod";
import { isPasswordValid, passwordPolicy } from "@/lib/auth/password";

export const loginSchema = z.object({ email: z.string().trim().email("กรุณากรอกอีเมลที่ถูกต้อง"), password: z.string().min(1, "กรุณากรอกรหัสผ่าน") });
export const passwordSchema = z.string().refine(isPasswordValid, passwordPolicy);
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1, "กรุณากรอกรหัสผ่านปัจจุบัน"), newPassword: passwordSchema });
export const forgotPasswordSchema = z.object({ email: z.string().trim().email("กรุณากรอกอีเมลที่ถูกต้อง") });
export const resetPasswordSchema = z.object({ token: z.string().min(32), newPassword: passwordSchema });

export const userSchema = z.object({
  employeeId: z.string().trim().min(1, "กรุณากรอกรหัสพนักงาน"),
  firstName: z.string().trim().min(1, "กรุณากรอกชื่อ"),
  lastName: z.string().trim().min(1, "กรุณากรอกนามสกุล"),
  nickname: z.string().trim().max(100).optional(),
  email: z.string().trim().email("กรุณากรอกอีเมลที่ถูกต้อง"),
  phone: z.string().trim().max(30).optional(),
  position: z.string().trim().max(150).optional(),
  departmentId: z.string().cuid().optional(),
  teamId: z.string().cuid().optional(),
  roleId: z.string().cuid("บทบาทไม่ถูกต้อง"),
  password: passwordSchema.optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]),
});

export const profileSchema = z.object({ nickname: z.string().trim().max(100).optional(), phone: z.string().trim().max(30).optional(), profileImage: z.string().trim().url("URL รูปภาพไม่ถูกต้อง").optional().or(z.literal("")) });
