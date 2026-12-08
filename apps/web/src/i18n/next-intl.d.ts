import type messages from "../../messages/ar.json";
import type { Locale } from "./config";

// Makes translation keys type-checked: t("Home.title") works, t("Home.typo") does not compile.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
