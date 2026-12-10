import { getRequestConfig } from "next-intl/server";
import { defaultLocale } from "./config";

// Version 1 is Arabic only, so the locale is fixed and URLs have no /ar prefix.
// With a second language, read the locale from the URL here (next-intl "routing" setup).
export default getRequestConfig(async () => {
  const locale = defaultLocale;
  return {
    locale,
    messages: (await import(`../../messages/${locale}/index.ts`)).default,
  };
});
