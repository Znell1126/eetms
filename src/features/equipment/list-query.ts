import { EquipmentCriticality, EquipmentStatus } from "@prisma/client";

export function equipmentListQuery(params: { page?: string; status?: string; criticality?: string }) {
  const requestedPage = Number(params.page);
  return {
    page: Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
    status: Object.values(EquipmentStatus).includes(params.status as EquipmentStatus) ? params.status as EquipmentStatus : undefined,
    criticality: Object.values(EquipmentCriticality).includes(params.criticality as EquipmentCriticality) ? params.criticality as EquipmentCriticality : undefined,
  };
}
