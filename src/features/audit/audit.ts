import { prisma } from "@/lib/prisma";
export type AuditInput={actorId?:string;action:string;entityType:string;entityId?:string;metadata?:Record<string,string|number|boolean|null>};
export async function recordAudit(input:AuditInput){await prisma.auditLog.create({data:input});}
export function safeAuditMetadata(value:Record<string,unknown>){return Object.fromEntries(Object.entries(value).filter(([,v])=>v===null||["string","number","boolean"].includes(typeof v))) as Record<string,string|number|boolean|null>;}
