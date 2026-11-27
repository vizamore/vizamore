export const SERVICES = ["visa", "tour", "flight", "hotel", "insurance"] as const;
export type Service = (typeof SERVICES)[number];

export const SERVICE_LABEL: Record<Service, string> = {
  visa: "Visa",
  tour: "Tour",
  flight: "Flight",
  hotel: "Hotel",
  insurance: "Travel insurance",
};

/** Top-level groups in the enquiry bar. "Others" holds three services. */
export const SERVICE_GROUPS = [
  { id: "visas", label: "Visas", services: ["visa"] },
  { id: "tours", label: "Tours", services: ["tour"] },
  { id: "others", label: "Others", services: ["flight", "hotel", "insurance"] },
] as const satisfies readonly { id: string; label: string; services: readonly Service[] }[];

export type ServiceGroupId = (typeof SERVICE_GROUPS)[number]["id"];

export function groupOf(service: Service): ServiceGroupId {
  return SERVICE_GROUPS.find((g) => (g.services as readonly Service[]).includes(service))!.id;
}
