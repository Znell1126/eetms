import { PrismaClient } from "@prisma/client";
import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";

const prisma = new PrismaClient();
const scrypt = promisify(scryptCallback);
const permissions = [
  "task.create", "task.read", "task.update", "task.delete", "task.assign", "task.verify", "task.approve",
  "energy.read", "energy.write", "energy.manage",
  "pm.read", "pm.create", "pm.update", "pm.manage",
  "equipment.read", "equipment.create", "equipment.update", "equipment.manage",
  "project.read", "project.create", "project.update", "project.manage",
  "report.read", "report.export", "user.read", "user.create", "user.update", "user.manage", "settings.read", "settings.manage",
];
const rolePermissions = {
  ADMIN: permissions,
  ENGINEERING_MANAGER: ["task.create", "task.read", "task.update", "task.delete", "task.assign", "task.verify", "task.approve", "energy.read", "energy.write", "energy.manage", "pm.read", "pm.create", "pm.update", "pm.manage", "equipment.read", "equipment.create", "equipment.update", "equipment.manage", "report.read", "report.export", "user.read"],
  ENGINEER: ["task.create", "task.read", "task.update", "task.assign", "task.verify", "energy.read", "energy.write", "pm.read", "pm.create", "pm.update", "equipment.read", "equipment.update", "report.read"],
  SUPERVISOR: ["task.create", "task.read", "task.update", "task.assign", "task.verify", "energy.read", "pm.read", "pm.update", "equipment.read", "report.read"],
  TECHNICIAN: ["task.read", "task.update", "pm.read", "pm.update", "equipment.read"],
  VIEWER: ["task.read", "energy.read", "pm.read", "equipment.read", "report.read"],
};
rolePermissions.ENGINEERING_MANAGER.push("project.read", "project.create", "project.update", "project.manage");
rolePermissions.ENGINEER.push("project.read", "project.create", "project.update");
rolePermissions.SUPERVISOR.push("project.read");
const roles = [
  ["ADMIN", "Admin"], ["ENGINEERING_MANAGER", "Engineering Manager"], ["ENGINEER", "Engineer"], ["SUPERVISOR", "Supervisor"], ["TECHNICIAN", "Technician"], ["VIEWER", "Viewer"],
];

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 });
  return `scrypt$16384$8$1$${salt}$${Buffer.from(derived).toString("hex")}`;
}

async function main() {
  const permissionRecords = await Promise.all(permissions.map((code) => prisma.permission.upsert({ where: { code }, update: { deletedAt: null }, create: { code, name: code } })));
  const permissionIds = new Map(permissionRecords.map((permission) => [permission.code, permission.id]));
  for (const [code, name] of roles) {
    const role = await prisma.role.upsert({ where: { code }, update: { name, deletedAt: null }, create: { code, name } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({ data: rolePermissions[code].map((permissionCode) => ({ roleId: role.id, permissionId: permissionIds.get(permissionCode) })) });
  }
  await Promise.all([
    ["EL", "Electrical Maintenance"], ["BD", "Breakdown"], ["PM", "Preventive Maintenance"], ["EN", "Energy Management"], ["PRJ", "Project / Improvement"], ["ISO", "ISO 50001"], ["DOC", "Documentation"],
  ].map(([code, name]) => prisma.taskCategory.upsert({ where: { code }, update: { name, deletedAt: null }, create: { code, name } })));
  await Promise.all([["CORRECTIVE", "Corrective Maintenance"], ["BREAKDOWN", "Breakdown"], ["PM", "Preventive Maintenance"], ["INSPECTION", "Inspection"], ["PROJECT", "Project"]].map(([code, name]) => prisma.taskType.upsert({ where: { code }, update: { name, deletedAt: null }, create: { code, name } })));
  await Promise.all([["P1", "P1 Critical", 1], ["P2", "P2 High", 2], ["P3", "P3 Normal", 3], ["P4", "P4 Low", 4]].map(([code, name, level]) => prisma.taskPriority.upsert({ where: { code }, update: { name, level, deletedAt: null }, create: { code, name, level } })));
  await Promise.all([["SPARE_PART", "Waiting Spare Part"], ["PRODUCTION", "Waiting Production"], ["SHUTDOWN", "Waiting Shutdown"], ["CONTRACTOR", "Waiting Contractor"], ["PURCHASE", "Waiting Purchase"], ["APPROVAL", "Waiting Approval"], ["MATERIAL", "Waiting Material"], ["ENGINEERING_DECISION", "Waiting Engineering Decision"], ["OTHER", "Other"]].map(([code, name]) => prisma.waitingReason.upsert({ where: { code }, update: { name, deletedAt: null }, create: { code, name } })));
  const equipmentTypes = await Promise.all([["MOTOR", "Motor"], ["PUMP", "Pump"], ["HVAC", "HVAC"], ["ELECTRICAL", "Electrical Panel"], ["UTILITY", "Utility Equipment"]].map(([code, name]) => prisma.equipmentType.upsert({ where: { code }, update: { name, deletedAt: null }, create: { code, name } })));

  if (process.env.NODE_ENV === "production") return;
  const departments = await Promise.all([["ENG", "วิศวกรรม"], ["PROD", "ผลิต"], ["QA", "ประกันคุณภาพ"], ["WH", "คลังสินค้า"], ["MNT", "ซ่อมบำรุง"]].map(([code, name]) => prisma.department.upsert({ where: { code }, update: { name, deletedAt: null }, create: { code, name } })));
  const engineering = departments.find((department) => department.code === "ENG");
  if (!engineering) throw new Error("Engineering department seed failed");
  const teams = await Promise.all([["ENG-ELEC", "ไฟฟ้า"], ["ENG-UTILITY", "สาธารณูปโภค"], ["ENG-ENERGY", "การจัดการพลังงาน"], ["ENG-MAINT", "ซ่อมบำรุง"]].map(([code, name]) => prisma.team.upsert({ where: { code }, update: { name, departmentId: engineering.id, deletedAt: null }, create: { code, name, departmentId: engineering.id } })));
  const teamByCode = new Map(teams.map((team) => [team.code, team.id]));
  const typeByCode = new Map(equipmentTypes.map((type) => [type.code, type.id]));
  await Promise.all([["DEV-MTR-001", "Development Motor", "MOTOR"], ["DEV-PMP-001", "Development Pump", "PUMP"]].map(([assetNumber, name, typeCode]) => prisma.equipment.upsert({ where: { assetNumber }, update: { name, typeId: typeByCode.get(typeCode), deletedAt: null }, create: { assetNumber, name, typeId: typeByCode.get(typeCode) } })));

  const password = process.env.EETMS_DEV_ADMIN_PASSWORD;
  const userPassword = process.env.EETMS_DEV_USER_PASSWORD || password;
  if (process.env.NODE_ENV !== "production" && password) {
    const adminRole = await prisma.role.findUniqueOrThrow({ where: { code: "ADMIN" } });
    const user = await prisma.user.upsert({ where: { email: "admin@eetms.local" }, update: { passwordHash: await hashPassword(password), status: "ACTIVE", departmentId: engineering.id, teamId: teamByCode.get("ENG-ELEC"), deletedAt: null }, create: { employeeId: "DEV-ADMIN", email: "admin@eetms.local", firstName: "Development", lastName: "Administrator", passwordHash: await hashPassword(password), status: "ACTIVE", departmentId: engineering.id, teamId: teamByCode.get("ENG-ELEC") } });
    await prisma.userRole.upsert({ where: { userId_roleId: { userId: user.id, roleId: adminRole.id } }, update: {}, create: { userId: user.id, roleId: adminRole.id } });
  }
  if (userPassword) {
    const testUsers = [["manager@eetms.local", "DEV-MANAGER", "Engineering", "Manager", "ENGINEERING_MANAGER", "ENG-ENERGY"], ["engineer@eetms.local", "DEV-ENGINEER", "Energy", "Engineer", "ENGINEER", "ENG-ENERGY"], ["supervisor@eetms.local", "DEV-SUPERVISOR", "Electrical", "Supervisor", "SUPERVISOR", "ENG-ELEC"], ["technician1@eetms.local", "DEV-TECH-01", "Electrical", "Technician One", "TECHNICIAN", "ENG-ELEC"], ["technician2@eetms.local", "DEV-TECH-02", "Utility", "Technician Two", "TECHNICIAN", "ENG-UTILITY"], ["viewer@eetms.local", "DEV-VIEWER", "Operations", "Viewer", "VIEWER", "ENG-MAINT"]];
    for (const [email, employeeId, firstName, lastName, roleCode, teamCode] of testUsers) {
      const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
      const user = await prisma.user.upsert({ where: { email }, update: { employeeId, firstName, lastName, departmentId: engineering.id, teamId: teamByCode.get(teamCode), passwordHash: await hashPassword(userPassword), status: "ACTIVE", deletedAt: null }, create: { email, employeeId, firstName, lastName, departmentId: engineering.id, teamId: teamByCode.get(teamCode), passwordHash: await hashPassword(userPassword), status: "ACTIVE" } });
      await prisma.userRole.upsert({ where: { userId_roleId: { userId: user.id, roleId: role.id } }, update: {}, create: { userId: user.id, roleId: role.id } });
    }
  }

  const demoAdmin = await prisma.user.findUnique({ where: { email: "admin@eetms.local" } });
  if (demoAdmin) {
    const addDays = (days) => new Date(Date.now() + days * 86400000);
    const assets = await Promise.all([
      ["AST-MTR-001", "มอเตอร์สายพานผลิต 1", "MOTOR", "CRITICAL", "อาคารผลิต A"], ["AST-PMP-001", "ปั๊มน้ำหล่อเย็นหลัก", "PUMP", "HIGH", "Utility"],
      ["AST-HVAC-001", "เครื่องปรับอากาศห้องควบคุม", "HVAC", "MEDIUM", "Control Room"], ["AST-MDB-001", "ตู้เมนไฟฟ้า MDB-01", "ELECTRICAL", "CRITICAL", "ห้องไฟฟ้า"],
      ["AST-CMP-001", "เครื่องอัดอากาศ 75 kW", "UTILITY", "HIGH", "Compressor Room"],
    ].map(([assetNumber, name, typeCode, criticality, area]) => prisma.equipment.upsert({ where: { assetNumber }, update: { name, typeId: typeByCode.get(typeCode), criticality, area, status: "ACTIVE", deletedAt: null }, create: { assetNumber, name, typeId: typeByCode.get(typeCode), criticality, area, status: "ACTIVE", manufacturer: "Demo Industrial", model: `EETMS-${typeCode}` } })));
    const assetByNumber = new Map(assets.map((asset) => [asset.assetNumber, asset]));
    const meters = await Promise.all([
      ["MTR-ELEC-MAIN", "มิเตอร์ไฟฟ้าหลัก", "ELECTRICITY", "kWh", "AST-MDB-001"], ["MTR-COMP-01", "มิเตอร์เครื่องอัดอากาศ", "ELECTRICITY", "kWh", "AST-CMP-001"], ["MTR-WATER-01", "มิเตอร์น้ำ Utility", "WATER", "m3", "AST-PMP-001"],
    ].map(([code, name, energyType, unit, assetNumber]) => prisma.energyMeter.upsert({ where: { code }, update: { name, energyType, unit, equipmentId: assetByNumber.get(assetNumber)?.id, active: true, deletedAt: null }, create: { code, name, energyType, unit, equipmentId: assetByNumber.get(assetNumber)?.id, area: assetByNumber.get(assetNumber)?.area } })));
    const meterByCode = new Map(meters.map((meter) => [meter.code, meter]));
    for (const [index, consumption] of [12450, 11820, 13110, 12780, 12240, 13560].entries()) {
      const readingAt = new Date(); readingAt.setDate(1 + index * 5); readingAt.setHours(8, 0, 0, 0);
      await prisma.energyReading.upsert({ where: { meterId_readingAt: { meterId: meterByCode.get("MTR-ELEC-MAIN").id, readingAt } }, update: { consumption, value: 100000 + consumption * (index + 1), note: "ข้อมูลตัวอย่าง Dashboard" }, create: { meterId: meterByCode.get("MTR-ELEC-MAIN").id, readingAt, consumption, value: 100000 + consumption * (index + 1), note: "ข้อมูลตัวอย่าง Dashboard", recordedById: demoAdmin.id } });
    }
    await Promise.all([
      ["PM-MTR-001", "ตรวจเช็กมอเตอร์สายพานรายเดือน", "AST-MTR-001", 30, 2], ["PM-PMP-001", "ตรวจปั๊มน้ำหล่อเย็น", "AST-PMP-001", 14, 5], ["PM-MDB-001", "Thermoscan ตู้ MDB", "AST-MDB-001", 90, 20],
    ].map(([code, name, assetNumber, frequencyDays, dueIn]) => prisma.preventiveMaintenancePlan.upsert({ where: { code }, update: { name, equipmentId: assetByNumber.get(assetNumber).id, frequencyDays, nextDueAt: addDays(dueIn), active: true, deletedAt: null }, create: { code, name, equipmentId: assetByNumber.get(assetNumber).id, frequencyDays, nextDueAt: addDays(dueIn), estimatedMinutes: 90, checklist: ["ตรวจสภาพภายนอก", "วัดค่าการทำงาน", "ทำความสะอาด", "บันทึกผล"], createdById: demoAdmin.id } })));
    const project = await prisma.engineeringProject.upsert({ where: { code: "PRJ-ENERGY-2026" }, update: { name: "โครงการลดการใช้พลังงานระบบอัดอากาศ", status: "ACTIVE", deletedAt: null }, create: { code: "PRJ-ENERGY-2026", name: "โครงการลดการใช้พลังงานระบบอัดอากาศ", description: "ลดการสูญเสียและปรับแรงดันให้เหมาะสม", status: "ACTIVE", startAt: addDays(-30), endAt: addDays(90), budget: 350000, owner: "ทีมจัดการพลังงาน", createdById: demoAdmin.id } });
    await prisma.enpiIndicator.upsert({ where: { code: "ENPI-KWH-PROD" }, update: { name: "พลังงานไฟฟ้าต่อหน่วยผลิต", meterId: meterByCode.get("MTR-ELEC-MAIN").id, active: true, deletedAt: null }, create: { code: "ENPI-KWH-PROD", name: "พลังงานไฟฟ้าต่อหน่วยผลิต", meterId: meterByCode.get("MTR-ELEC-MAIN").id, denominatorLabel: "ตันผลิตภัณฑ์", baselineStart: new Date("2025-01-01"), baselineEnd: new Date("2025-12-31"), baselineEnergy: 1500000, baselineActivity: 50000, targetPercent: 5, createdById: demoAdmin.id } });
    await prisma.significantEnergyUse.upsert({ where: { code: "SEU-COMPRESSOR" }, update: { name: "ระบบอัดอากาศ", meterId: meterByCode.get("MTR-COMP-01").id, equipmentId: assetByNumber.get("AST-CMP-001").id, active: true, deletedAt: null }, create: { code: "SEU-COMPRESSOR", name: "ระบบอัดอากาศ", meterId: meterByCode.get("MTR-COMP-01").id, equipmentId: assetByNumber.get("AST-CMP-001").id, annualConsumption: 480000, sharePercent: 28.5, improvementPlan: "สำรวจรอยรั่วและปรับลดแรงดัน", responsible: "ทีมพลังงาน", createdById: demoAdmin.id } });
    const [category, type, priorities, technician] = await Promise.all([prisma.taskCategory.findUniqueOrThrow({ where: { code: "EL" } }), prisma.taskType.findUniqueOrThrow({ where: { code: "CORRECTIVE" } }), prisma.taskPriority.findMany(), prisma.user.findUnique({ where: { email: "technician1@eetms.local" } })]);
    const priorityByCode = new Map(priorities.map((item) => [item.code, item.id]));
    const demoTasks = [["DEMO-2026-0001", "ตรวจแก้เสียงผิดปกติมอเตอร์สายพาน", "IN_PROGRESS", "P1", -1, "AST-MTR-001"], ["DEMO-2026-0002", "เปลี่ยนซีลปั๊มน้ำหล่อเย็น", "ASSIGNED", "P2", 0, "AST-PMP-001"], ["DEMO-2026-0003", "สำรวจจุดรั่วระบบอัดอากาศ", "NEW", "P2", 3, "AST-CMP-001"], ["DEMO-2026-0004", "ตรวจอุณหภูมิตู้ MDB ด้วย Thermoscan", "VERIFICATION", "P3", 5, "AST-MDB-001"], ["DEMO-2026-0005", "ล้างฟิลเตอร์แอร์ห้องควบคุม", "WAITING", "P4", 7, "AST-HVAC-001"]];
    for (const [taskNumber, title, status, priorityCode, dueIn, assetNumber] of demoTasks) {
      const asset = assetByNumber.get(assetNumber); const task = await prisma.task.upsert({ where: { taskNumber }, update: { title, status, priorityId: priorityByCode.get(priorityCode), dueAt: addDays(dueIn), equipmentId: asset.id, equipmentName: asset.name, assetNumber: asset.assetNumber, deletedAt: null }, create: { taskNumber, title, description: "ข้อมูลตัวอย่างสำหรับทดสอบการทำงานครบวงจร", status, categoryId: category.id, typeId: type.id, priorityId: priorityByCode.get(priorityCode), departmentId: engineering.id, teamId: teamByCode.get("ENG-ELEC"), equipmentId: asset.id, equipmentName: asset.name, assetNumber: asset.assetNumber, createdById: demoAdmin.id, dueAt: addDays(dueIn), projectId: project.id } });
      if (technician) await prisma.taskAssignment.upsert({ where: { taskId_userId: { taskId: task.id, userId: technician.id } }, update: { removedAt: null }, create: { taskId: task.id, userId: technician.id, assignedById: demoAdmin.id } });
    }

    const technicianRole = await prisma.role.findUniqueOrThrow({ where: { code: "TECHNICIAN" } });
    const sharedDemoHash = userPassword ? await hashPassword(userPassword) : demoAdmin.passwordHash;
    const demoStaff = [];
    for (let index = 1; index <= 15; index += 1) {
      const number = String(index).padStart(2, "0"); const teamCode = ["ENG-ELEC", "ENG-UTILITY", "ENG-MAINT"][index % 3];
      const staff = await prisma.user.upsert({ where: { email: `staff${number}@eetms.local` }, update: { employeeId: `EMP-${number}`, firstName: `ช่างตัวอย่าง ${number}`, lastName: "ทีมวิศวกรรม", nickname: `ช่าง${number}`, position: "ช่างเทคนิค", departmentId: engineering.id, teamId: teamByCode.get(teamCode), status: "ACTIVE", deletedAt: null, ...(sharedDemoHash ? { passwordHash: sharedDemoHash } : {}) }, create: { email: `staff${number}@eetms.local`, employeeId: `EMP-${number}`, firstName: `ช่างตัวอย่าง ${number}`, lastName: "ทีมวิศวกรรม", nickname: `ช่าง${number}`, position: "ช่างเทคนิค", departmentId: engineering.id, teamId: teamByCode.get(teamCode), status: "ACTIVE", passwordHash: sharedDemoHash } });
      await prisma.userRole.upsert({ where: { userId_roleId: { userId: staff.id, roleId: technicianRole.id } }, update: {}, create: { userId: staff.id, roleId: technicianRole.id } }); demoStaff.push(staff);
    }
    const shiftTimes = { MORNING: ["08:00", "16:00"], AFTERNOON: ["16:00", "00:00"], NIGHT: ["00:00", "08:00"], OFF: [null, null] };
    const weekStart = new Date(); weekStart.setHours(0, 0, 0, 0);
    for (const [staffIndex, staff] of demoStaff.entries()) for (let day = 0; day < 14; day += 1) { const shiftDate = new Date(weekStart.getTime() + day * 86400000); const shift = day % 7 === (staffIndex % 7) ? "OFF" : ["MORNING", "AFTERNOON", "NIGHT"][staffIndex % 3]; const [startTime, endTime] = shiftTimes[shift]; await prisma.workShift.upsert({ where: { userId_shiftDate: { userId: staff.id, shiftDate } }, update: { shift, startTime, endTime }, create: { userId: staff.id, shiftDate, shift, startTime, endTime, note: "ตารางกะตัวอย่าง" } }); }

    const projectExamples = [
      ["PRJ-LED-2026", "เปลี่ยนระบบแสงสว่างเป็น LED", "COMPLETED", -150, -60, 480000], ["PRJ-PFC-2026", "ปรับปรุง Power Factor โรงงาน", "COMPLETED", -120, -30, 620000], ["PRJ-WATER-2026", "ลดการใช้น้ำในระบบหล่อเย็น", "COMPLETED", -90, -10, 280000], ["PRJ-SOLAR-2026", "ติดตั้ง Solar Rooftop ระยะที่ 1", "ACTIVE", -45, 120, 4500000], ["PRJ-IOT-2026", "ระบบติดตามพลังงาน IoT", "PLANNING", 10, 180, 950000],
    ];
    const seededProjects = [];
    for (const [code, name, status, startIn, endIn, budget] of projectExamples) seededProjects.push(await prisma.engineeringProject.upsert({ where: { code }, update: { name, status, startAt: addDays(startIn), endAt: addDays(endIn), budget, owner: "ฝ่ายวิศวกรรม", deletedAt: null }, create: { code, name, description: `โครงการตัวอย่าง ${name} พร้อมข้อมูลผลงาน ต้นทุน และบทเรียน`, status, startAt: addDays(startIn), endAt: addDays(endIn), budget, owner: "ฝ่ายวิศวกรรม", createdById: demoAdmin.id } }));
    const workExamples = [
      "ตรวจวัดโหลดมอเตอร์สายการผลิต", "เปลี่ยนลูกปืนมอเตอร์พัดลม", "แก้ไขจุดรั่วลมอัดโซน A", "ติดตั้งหลอด LED อาคารคลังสินค้า", "ตรวจสอบระบบกราวด์ตู้ MDB", "ทำความสะอาดคอยล์เย็น AHU", "ปรับตั้งแรงดันเครื่องอัดอากาศ", "เปลี่ยน Mechanical seal ปั๊ม", "ติดตั้งมิเตอร์พลังงานย่อย", "ตรวจ Thermoscan ตู้ไฟ", "ปรับปรุง Power factor", "สำรวจการใช้พลังงาน SEU", "ตรวจสอบ Emergency light", "บำรุงรักษา UPS ห้อง Server", "เปลี่ยนสายพานพัดลม Cooling tower", "สอบเทียบมิเตอร์น้ำ", "แก้ไข Alarm อินเวอร์เตอร์", "ติดตั้ง Sensor อุณหภูมิ", "ตรวจ PM หม้อแปลง", "สรุปผลโครงการลดพลังงาน",
    ];
    for (const [index, title] of workExamples.entries()) {
      const taskNumber = `SAMPLE-2026-${String(index + 1).padStart(4, "0")}`; const closedTask = index < 12; const status = closedTask ? "CLOSED" : ["NEW", "ASSIGNED", "IN_PROGRESS", "WAITING", "COMPLETED_WORK", "VERIFICATION"][index % 6]; const asset = assets[index % assets.length]; const owner = demoStaff[index % demoStaff.length]; const linkedProject = closedTask ? seededProjects[index % 3] : seededProjects[3 + (index % 2)];
      const task = await prisma.task.upsert({ where: { taskNumber }, update: { title, description: `รายละเอียดตัวอย่าง: ${title} ตรวจสอบความปลอดภัย บันทึกค่าก่อนดำเนินการ ปฏิบัติงาน และยืนยันผลหลังดำเนินการ`, status, priorityId: priorityByCode.get(["P1", "P2", "P3", "P4"][index % 4]), equipmentId: asset.id, equipmentName: asset.name, assetNumber: asset.assetNumber, dueAt: addDays(closedTask ? -index - 5 : index - 10), completedAt: closedTask ? addDays(-index - 4) : null, closedAt: closedTask ? addDays(-index - 3) : null, projectId: linkedProject.id, deletedAt: null }, create: { taskNumber, title, description: `รายละเอียดตัวอย่าง: ${title} ตรวจสอบความปลอดภัย บันทึกค่าก่อนดำเนินการ ปฏิบัติงาน และยืนยันผลหลังดำเนินการ`, status, categoryId: category.id, typeId: type.id, priorityId: priorityByCode.get(["P1", "P2", "P3", "P4"][index % 4]), departmentId: engineering.id, teamId: owner.teamId, equipmentId: asset.id, equipmentName: asset.name, assetNumber: asset.assetNumber, area: asset.area, createdById: demoAdmin.id, dueAt: addDays(closedTask ? -index - 5 : index - 10), completedAt: closedTask ? addDays(-index - 4) : null, closedAt: closedTask ? addDays(-index - 3) : null, projectId: linkedProject.id } });
      await prisma.taskAssignment.upsert({ where: { taskId_userId: { taskId: task.id, userId: owner.id } }, update: { removedAt: null }, create: { taskId: task.id, userId: owner.id, assignedById: demoAdmin.id, acceptedAt: addDays(-index - 7) } });
      if (closedTask) {
        const existingLog = await prisma.taskWorkLog.findFirst({ where: { taskId: task.id, workDescription: { startsWith: "ดำเนินการตามขั้นตอนมาตรฐาน" } } }); if (!existingLog) await prisma.taskWorkLog.create({ data: { taskId: task.id, userId: owner.id, startedAt: addDays(-index - 6), endedAt: addDays(-index - 6 + 0.08), durationMinutes: 90 + index * 10, workDescription: `ดำเนินการตามขั้นตอนมาตรฐานและทดสอบ ${title} เรียบร้อย`, problemFound: index % 2 ? "อุปกรณ์เสื่อมสภาพจากการใช้งาน" : "พบค่าการทำงานคลาดเคลื่อน", actionTaken: "แก้ไข เปลี่ยนชิ้นส่วน และทดสอบซ้ำจนผ่านเกณฑ์", recommendation: "ติดตามผลในรอบ PM ถัดไป", manpower: 2 } });
        const existingCost = await prisma.taskCost.findFirst({ where: { taskId: task.id, reference: `DEMO-${index + 1}` } }); if (!existingCost) await prisma.taskCost.create({ data: { taskId: task.id, recordedById: demoAdmin.id, type: index % 3 === 0 ? "CONTRACTOR" : "LABOR", amount: 1200 + index * 350, description: "ค่าใช้จ่ายตัวอย่างของงานที่เสร็จสิ้น", reference: `DEMO-${index + 1}` } });
      }
    }
    for (const notification of [{ title: "งาน P1 เกินกำหนด", body: "กรุณาตรวจสอบมอเตอร์สายพานผลิต 1", href: "/today" }, { title: "PM ใกล้ครบกำหนด", body: "มีแผน PM ที่ต้องดำเนินการภายใน 7 วัน", href: "/pm" }]) {
      const exists = await prisma.notification.findFirst({ where: { userId: demoAdmin.id, title: notification.title } });
      if (!exists) await prisma.notification.create({ data: { userId: demoAdmin.id, ...notification } });
    }
  }
}

main().finally(() => prisma.$disconnect());
