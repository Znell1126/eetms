import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { randomUUID } from "node:crypto";
const allowed = new Map([["image/jpeg", ["jpg", "jpeg"]], ["image/png", ["png"]], ["application/pdf", ["pdf"]], ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ["xlsx"]], ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ["docx"]]]);
export const maxUploadBytes = Number(process.env.EETMS_MAX_UPLOAD_BYTES ?? 10 * 1024 * 1024);
export function validateUpload(file: File) { if (!file.name || file.name.includes("/") || file.name.includes("\\") || file.name.includes("..")) throw new Error("ชื่อไฟล์ไม่ปลอดภัย"); const extension = basename(file.name).split(".").pop()?.toLowerCase(); if (!extension || !allowed.get(file.type)?.includes(extension) || file.size <= 0 || file.size > maxUploadBytes) throw new Error("ไฟล์ไม่รองรับหรือมีขนาดเกินกำหนด"); }
export class LocalStorageService { private root = join(process.cwd(), "storage", "uploads"); async save(file: File) { validateUpload(file); await mkdir(this.root, { recursive: true }); const key = `${randomUUID()}.${basename(file.name).split(".").pop()!.toLowerCase()}`; await writeFile(join(this.root, key), Buffer.from(await file.arrayBuffer()), { flag: "wx" }); return key; } async read(key: string) { if (basename(key) !== key) throw new Error("Invalid storage key"); return readFile(join(this.root, key)); } }
export const storage = new LocalStorageService();
