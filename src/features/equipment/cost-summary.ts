export type EquipmentTaskCost = { costs: ReadonlyArray<{ amount: { toNumber(): number } }>; spareParts: ReadonlyArray<{ quantity: { toNumber(): number }; unitCost: { toNumber(): number } }> };

export function equipmentCostSummary(tasks: ReadonlyArray<EquipmentTaskCost>) {
  return tasks.reduce((summary, task) => ({
    directCost: summary.directCost + task.costs.reduce((total, cost) => total + cost.amount.toNumber(), 0),
    sparePartCost: summary.sparePartCost + task.spareParts.reduce((total, part) => total + part.quantity.toNumber() * part.unitCost.toNumber(), 0),
  }), { directCost: 0, sparePartCost: 0 });
}
