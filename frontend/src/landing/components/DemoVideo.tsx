import { useRef, useState } from 'react';
import { Play } from 'lucide-react';

const videoUrl = import.meta.env.VITE_WALKTHROUGH_URL || 'https://dndfqnd7usdgdh3o.public.blob.vercel-storage.com/CallFlow-walkthrough.mp4';

export function DemoVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  async function play() {
    const player = video.current;
    if (!player) return;
    setFailed(false);
    setStarted(true);
    player.focus({ preventScroll: true });
    try {
      await player.play();
    } catch {
      setFailed(true);
    }
  }

  return (
    <section
      id="walkthrough"
      aria-labelledby="walkthrough-title"
      className="scroll-mt-20 border-t border-slate-200 bg-slate-50/70"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 id="walkthrough-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
            See how CallFlow handles a repeat call
          </h2>
          <span className="text-sm font-medium tabular-nums text-slate-600">2 min 33 sec</span>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm">
          <video
            ref={video}
            aria-label="CallFlow walkthrough with captions"
            className="block aspect-video w-full focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500"
            src={videoUrl}
            poster="/callflow-walkthrough.jpg"
            playsInline
            preload="none"
            controls={started}
            onError={() => setFailed(true)}
          />
          {!started && (
            <button
              type="button"
              onClick={play}
              aria-label="Play CallFlow walkthrough"
              className="absolute inset-0 grid place-items-center bg-slate-900/10 hover:bg-slate-900/20 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-brand-500"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-white shadow-lg sm:h-20 sm:w-20">
                <Play className="ml-1 h-6 w-6 fill-current sm:h-8 sm:w-8" />
              </span>
            </button>
          )}
        </div>
        {failed && (
          <p role="alert" className="mt-3 text-sm text-slate-700">
            Playback failed. <a href={videoUrl} className="text-brand-700 underline">Open the video directly</a>
          </p>
        )}
      </div>
    </section>
  );
}
