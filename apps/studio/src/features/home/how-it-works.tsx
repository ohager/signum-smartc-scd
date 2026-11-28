import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { CodeIcon, FlaskConicalIcon, BugIcon, RocketIcon } from "lucide-react";
import { t } from "@/i18n/runtime";
import { DocsLink } from "@/components/ui/docs-link";

interface Step {
  id: "write" | "test" | "simulate" | "deploy";
  icon: typeof CodeIcon;
  soon?: boolean;
}

const STEPS: Step[] = [
  { id: "write", icon: CodeIcon },
  { id: "test", icon: FlaskConicalIcon },
  { id: "simulate", icon: BugIcon },
  { id: "deploy", icon: RocketIcon },
];

/** The step ids, each the quick start's section of the same name. */
export const HOW_IT_WORKS_STEPS = STEPS.map((step) => step.id);

export function HowItWorks() {
  return (
    <section className="px-6 py-6">
      <h2 className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        {t("home.howItWorks.heading")}
        <span className="h-px flex-1 bg-border" />
      </h2>

      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((step, index) => (
          <li key={step.id}>
            {/* Each step opens its section of the quick start. */}
            <DocsLink page="quick-start" anchor={step.id} className="block h-full">
              <Panel
                variant="bracketed"
                className={
                  "motion-control group h-full " +
                  (step.soon
                    ? "border-dashed bg-transparent"
                    : "hover:border-[var(--accent-2)]")
                }
              >
                <div className="flex h-full flex-col gap-2.5 p-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={
                        "flex h-6 w-6 shrink-0 items-center justify-center font-mono text-[11px] tabular-nums " +
                        (step.soon
                          ? "bg-muted text-muted-foreground"
                          : "bg-[color-mix(in_srgb,var(--accent-1)_12%,transparent)] text-[var(--accent-2)]")
                      }
                    >
                      {index + 1}
                    </span>
                    <span
                      className={
                        "text-sm font-medium " + (step.soon ? "text-muted-foreground" : "")
                      }
                    >
                      {t(`home.howItWorks.${step.id}.title`)}
                    </span>
                    <step.icon
                      className={
                        "ml-auto h-4 w-4 shrink-0 " +
                        (step.soon
                          ? "text-muted-foreground/60"
                          : "text-muted-foreground transition-colors group-hover:text-[var(--accent-2)]")
                      }
                    />
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground">{t(`home.howItWorks.${step.id}.blurb`)}</p>

                  {step.soon && (
                    <Badge
                      variant="secondary"
                      className="mt-auto w-fit font-mono text-[10px] uppercase tracking-wider"
                    >
                      {t("home.howItWorks.soon")}
                    </Badge>
                  )}
                </div>
              </Panel>
            </DocsLink>
          </li>
        ))}
      </ol>
    </section>
  );
}
