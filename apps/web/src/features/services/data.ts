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

/** One free service the page will offer. `key` matches the texts in `Services.items`. */
export type Service = { key: ServiceKey; Icon: LucideIcon };

export type ServiceKey = "health" | "mind" | "learn" | "legal" | "work" | "home" | "language" | "tech";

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

/** Every service, in the order the list shows them. */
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
