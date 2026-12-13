import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Use these instead of next/link and next/navigation: they keep the language in the address.
export const { Link, usePathname, useRouter, getPathname } = createNavigation(routing);
