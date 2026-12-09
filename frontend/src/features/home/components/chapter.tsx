import { cn } from "@/lib/utils";

export { Chapter } from "./chapter-section";

/**
 * The page width inside a chapter.
 * Phone: one column, with a wide end padding for the vine (it runs in that gutter).
 * Tablet and desktop: two columns with a wide middle gap for the vine.
 */
export function ChapterColumns({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-6xl items-center xl:max-w-7xl gap-y-8 ps-6 pe-14 sm:ps-8 md:grid-cols-2 md:gap-x-24 md:px-8 lg:gap-x-40",
        className,
      )}
      {...props}
    />
  );
}

/** Marks a part that rises in when its chapter arrives. order: 0, 1, 2… (120ms apart). */
export function rise(order: number) {
  return { "data-rise": "", style: { "--rise": order } as React.CSSProperties };
}

export function ChapterHeading({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <header>
      <p className="text-sm text-muted-foreground">{eyebrow}</p>
      <h2 id={id} className="mt-1.5 font-heading text-[28px] leading-normal font-medium md:text-4xl">
        {title}
      </h2>
    </header>
  );
}
