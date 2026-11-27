import { Fragment, useEffect, useRef, useState } from "react";
import { AppWindow, Code2, Database, Monitor } from "lucide-react";

const steps = [
  { label: "Browser", icon: AppWindow },
  { label: "API", icon: Code2 },
  { label: "Database", icon: Database },
  { label: "UI", icon: Monitor },
];

export default function LoadingScreen({ ready = false, onComplete, onBack }: {
  ready?: boolean;
  onComplete: () => void;
  onBack?: () => void;
}) {
  const screenRef = useRef<HTMLElement>(null);
  const readyRef = useRef(ready);
  const completeRef = useRef(onComplete);
  const [status, setStatus] = useState("Loading portfolio…");
  const [leaving, setLeaving] = useState(false);
  const isPreview = Boolean(onBack);

  useEffect(() => { readyRef.current = ready; }, [ready]);
  useEffect(() => { completeRef.current = onComplete; }, [onComplete]);

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen) return;

    const nodes = [...screen.querySelectorAll<HTMLElement>(".request-journey-node")];
    const signals = [...screen.querySelectorAll<HTMLElement>(".request-journey-signal")];
    const links = [...screen.querySelectorAll<HTMLElement>(".request-journey-fill")];
    let frame = 0;
    let elapsed = 0;
    let lastTime: number | null = null;
    let progress = 0;
    let readyAt: number | null = null;
    let readyFrom = 0;
    let announcedReady = false;
    let fading = false;

    const animate = (time: number) => {
      if (lastTime !== null) elapsed += Math.min(time - lastTime, 100);
      lastTime = time;
      const dataReady = isPreview ? elapsed >= 3200 : readyRef.current;

      if (readyAt === null) {
        progress = Math.min(2, elapsed / 900);
        if (dataReady) {
          readyAt = elapsed;
          readyFrom = progress;
          setStatus("Preparing your view…");
        }
      }
      if (readyAt !== null) {
        const finish = Math.min(1, (elapsed - readyAt) / 900);
        progress = readyFrom + (3 - readyFrom) * (1 - Math.pow(1 - finish, 2));
        if (finish >= 1 && !announcedReady) {
          progress = 3;
          announcedReady = true;
          setStatus("Ready");
        }
        if (elapsed - readyAt >= 1200 && !fading) {
          fading = true;
          setLeaving(true);
        }
        if (elapsed - readyAt >= 1500) {
          completeRef.current();
          return;
        }
      }

      nodes.forEach((node, i) => node.classList.toggle("is-active", i <= Math.floor(progress + 0.00001)));
      links.forEach((link, i) => {
        link.style.transform = `scaleX(${Math.max(0, Math.min(1, progress - i))})`;
      });
      signals.forEach((signal) => { signal.style.opacity = "0"; });
      if (progress > 0) {
        const segment = Math.min(2, Math.floor(progress));
        const part = progress >= 3 ? 1 : progress - segment;
        signals[segment].style.opacity = "1";
        signals[segment].style.left = `calc(${part * 100}% - 4px)`;
      }
      frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => { window.cancelAnimationFrame(frame); };
  }, [isPreview]);

  return (
    <main ref={screenRef} className="grid min-h-svh place-items-center bg-background px-6 text-foreground" aria-busy={!onBack}>
      <div className={`w-full max-w-lg -translate-y-4 transition-opacity duration-300 sm:-translate-y-6 ${leaving ? "opacity-0" : "opacity-100"}`}>
        <div className="flex items-start" aria-hidden="true">
          {steps.map(({ label, icon: Icon }, index) => (
            <Fragment key={label}>
              <div className="flex w-12 shrink-0 flex-col items-center gap-3 sm:w-14 sm:gap-4">
                <div
                  className="request-journey-node flex h-12 w-12 items-center justify-center rounded-full border sm:h-14 sm:w-14"
                >
                  <Icon className="h-5 w-5 stroke-[1.5] sm:h-6 sm:w-6" />
                </div>
                <span className="font-mono text-[11px] font-medium text-foreground sm:text-xs">{label}</span>
              </div>
              {index < steps.length - 1 ? (
                <div className="relative mt-6 h-px min-w-0 flex-1 bg-border sm:mt-7">
                  <span className="request-journey-fill absolute inset-0 origin-left scale-x-0 bg-primary" />
                  <span className="request-journey-signal absolute -top-[3.5px] left-0 h-2 w-2 rounded-full bg-primary" />
                </div>
              ) : null}
            </Fragment>
          ))}
        </div>
        <p role="status" className="mt-14 text-center font-mono text-sm tracking-wide text-muted-foreground sm:mt-20 sm:text-base">
          {status}
        </p>
        {onBack ? <div className="mt-6 text-center"><button type="button" onClick={onBack} className="rounded-lg px-3 py-2 text-xs text-primary-text hover:bg-muted">Back to portfolio</button></div> : null}
      </div>
    </main>
  );
}
