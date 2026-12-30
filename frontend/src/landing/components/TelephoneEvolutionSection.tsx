import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ERA_SCROLL_SPAN, TELEPHONE_ERAS, getTargetEraIndex, preloadAllModels } from '../eras';
import { usePrefersReducedMotion } from '../usePrefersReducedMotion';
import { PhoneStageCanvas } from './PhoneStageCanvas';

// The sticky stage starts below the 72px header and its 1px border.
const HEADER_HEIGHT = 73;

export function TelephoneEvolutionSection() {
  const reducedMotion = usePrefersReducedMotion();
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const [activeEraIndex, setActiveEraIndex] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [stageReady, setStageReady] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    preloadAllModels();
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (stageReady) return;
    const timer = window.setTimeout(() => setStageReady(true), 7000);
    return () => window.clearTimeout(timer);
  }, [stageReady]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;
      const distance = track.offsetHeight - stage.offsetHeight;
      const scrolled = HEADER_HEIGHT - track.getBoundingClientRect().top;
      const progress = Math.max(0, Math.min(1, scrolled / Math.max(1, distance)));
      scrollProgressRef.current = progress;
      setActiveEraIndex(getTargetEraIndex(progress));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const jumpToEra = (index: number) => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    const distance = track.offsetHeight - stage.offsetHeight;
    const start = track.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT;
    window.scrollTo({ top: start + (index + 0.5) * ERA_SCROLL_SPAN * distance });
  };

  const handleStageReady = useCallback(() => setStageReady(true), []);
  const currentEra = TELEPHONE_ERAS[activeEraIndex];

  return (
    <section
      id="evolution"
      ref={trackRef}
      data-evolution-track="true"
      aria-label="Telephone evolution"
      className="relative border-t border-slate-200"
      style={{ height: 'calc(625dvh - ' + HEADER_HEIGHT + 'px)', scrollMarginTop: HEADER_HEIGHT }}
    >
      <div
        ref={stageRef}
        className="sticky overflow-hidden bg-white"
        style={{ top: HEADER_HEIGHT, height: 'calc(100dvh - ' + HEADER_HEIGHT + 'px)' }}
      >
        <PhoneStageCanvas
          scrollProgressRef={scrollProgressRef}
          targetEraIndex={activeEraIndex}
          reducedMotion={reducedMotion}
          visible={visible || !stageReady}
          onWarmupProgress={setLoaded}
          onStageReady={handleStageReady}
        />
        {!stageReady && (
          <div role="status" className="absolute inset-0 grid place-items-center bg-white text-sm text-slate-500">
            Loading telephone models ({loaded}/{TELEPHONE_ERAS.length})
          </div>
        )}
        <div className="absolute inset-x-0 bottom-5 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:bottom-8 sm:px-6 lg:px-8">
          <p aria-live="polite" className="text-sm font-semibold sm:text-base">
            <span className="mr-3 text-xs font-medium text-slate-500 sm:text-sm">{currentEra.years}</span>
            {currentEra.hardwareName}
          </p>
          <div className="flex items-center gap-3">
            {activeEraIndex === 0 && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                Scroll <ChevronDown className="h-4 w-4" />
              </span>
            )}
            <nav aria-label="Telephone eras" className="flex">
              {TELEPHONE_ERAS.map((era) => (
                <button
                  key={era.id}
                  type="button"
                  aria-current={era.index === activeEraIndex ? 'step' : undefined}
                  aria-label={era.years + ' ' + era.hardwareName}
                  className="grid h-9 w-9 place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-brand-500"
                  onClick={() => jumpToEra(era.index)}
                >
                  <span className={era.index === activeEraIndex ? 'h-2.5 w-2.5 rounded-full bg-brand-600' : 'h-2 w-2 rounded-full bg-slate-300'} />
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
