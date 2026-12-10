import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { CUBE_SERVICES, ORBIT_SERVICES } from "../data";
import "../services.css";

/**
 * The 3D hero of the Free services page: a paper planter that turns, a sprout growing out of it,
 * and services circling around it. Pure CSS 3D (see services.css).
 * Decorative only: the same services are listed in text below it, so screen readers skip it.
 */
export function SeedPlanter({ className }: { className?: string }) {
  const t = useTranslations("Services.items");

  return (
    <div className={cn("svc-scene", className)} aria-hidden>
      <div className="svc-shadow" />
      <div className="svc-stage">
        <div className="svc-cube">
          {CUBE_SERVICES.map(({ key, Icon }) => (
            <div key={key} className="svc-face">
              <Icon className="size-[34%]" strokeWidth={1.6} />
              <span className="text-[11px] leading-tight font-medium lg:text-sm">{t(`${key}.name`)}</span>
            </div>
          ))}
          <div className="svc-soil" />
          <div className="svc-sprout">
            <Sprout />
          </div>
          <div className="svc-sprout">
            <Sprout />
          </div>
        </div>

        <div className="svc-orbit">
          <div className="svc-ring" />
          <div className="svc-spin">
            {ORBIT_SERVICES.map(({ key, Icon }, i) => (
              <div
                key={key}
                className="svc-sat"
                style={{ "--a": `${(360 / ORBIT_SERVICES.length) * i + 20}deg` } as React.CSSProperties}
              >
                <div className="svc-chip">
                  <Icon className="size-[48%]" strokeWidth={1.7} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A young sprout: a stem, two leaves and a bud. Drawn bottom-centre so it grows from the soil. */
function Sprout() {
  return (
    <svg viewBox="0 0 100 95" fill="none">
      <path d="M50 95 C50 75 49 60 51 40" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" />
      <path d="M50 66 C36 66 22 58 18 42 C34 40 47 50 50 66Z" fill="var(--leaf)" />
      <path d="M51 54 C64 54 79 45 83 28 C66 27 53 38 51 54Z" fill="var(--better)" />
      <path d="M51 40 C45 30 46 18 51 10 C56 18 57 30 51 40Z" fill="var(--leaf-soft)" />
    </svg>
  );
}
