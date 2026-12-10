import {
  Briefcase,
  GraduationCap,
  HeartHandshake,
  Languages,
  Laptop,
  Scale,
  Stethoscope,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ServiceKind } from "@/lib/api/types";

/** One free service. `key` matches the texts in `Services.items` and the API's service kinds. */
export type Service = { key: ServiceKind; Icon: LucideIcon };

/** The four written on the sides of the turning planter. */
export const CUBE_SERVICES: Service[] = [
  { key: "health", Icon: Stethoscope },
  { key: "learn", Icon: GraduationCap },
  { key: "legal", Icon: Scale },
  { key: "work", Icon: Briefcase },
];

/** The four that circle around it. */
export const ORBIT_SERVICES: Service[] = [
  { key: "mind", Icon: HeartHandshake },
  { key: "home", Icon: Wrench },
  { key: "language", Icon: Languages },
  { key: "tech", Icon: Laptop },
];

/** Every service, in the order the list and the forms show them. */
export const SERVICES: Service[] = [
  CUBE_SERVICES[0],
  ORBIT_SERVICES[0],
  CUBE_SERVICES[1],
  CUBE_SERVICES[2],
  CUBE_SERVICES[3],
  ORBIT_SERVICES[1],
  ORBIT_SERVICES[2],
  ORBIT_SERVICES[3],
];

export const STEPS = ["offer", "check", "reach"] as const;

/** Services where the form reminds people that this is advice, not an emergency service. */
export const SENSITIVE_SERVICES: readonly ServiceKind[] = ["health", "mind", "legal"];

/** The icon of each service, for the forms and the admin page. */
export const SERVICE_ICON = Object.fromEntries(SERVICES.map((s) => [s.key, s.Icon])) as Record<ServiceKind, LucideIcon>;
