import { cn } from "@/lib/utils";

/** A story section. The wide end padding leaves room for the thread. */
export function StorySection({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("relative ps-6 pe-14 pt-12 pb-10 sm:ps-8", className)} {...props} />;
}

export function SectionHeading({ eyebrow, title, id }: { eyebrow: string; title: string; id: string }) {
  return (
    <header>
      <p className="text-sm text-muted-foreground">{eyebrow}</p>
      <h2 id={id} className="mt-1.5 font-heading text-[28px] leading-normal font-medium">
        {title}
      </h2>
    </header>
  );
}
