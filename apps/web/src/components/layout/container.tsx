import { cn } from "@/lib/utils";

/** The page width used everywhere: full width on phones, centred on tablets and desktops. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}
