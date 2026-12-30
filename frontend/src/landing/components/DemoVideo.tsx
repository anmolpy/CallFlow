import { useState, type RefObject } from 'react';

const videoUrl = import.meta.env.VITE_WALKTHROUGH_URL || 'https://dndfqnd7usdgdh3o.public.blob.vercel-storage.com/CallFlow-walkthrough.mp4';

export function DemoVideo({ video }: { video: RefObject<HTMLVideoElement> }) {
  const [failed, setFailed] = useState(false);

  return (
    <section id="walkthrough" aria-labelledby="walkthrough-title" className="bg-[#f3f6ff]">
      <div className="site-width grid items-center gap-9 py-16 lg:grid-cols-[3fr_2fr] lg:gap-20 lg:py-24">
        <div className="lg:order-last">
          <h2 id="walkthrough-title" className="site-heading">When a customer calls back</h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
            Follow a repeat caller from the queue to a teammate who can see what happened last time.
          </p>
          <p className="mt-5 text-sm font-semibold text-brand-700">Video walkthrough · 2 min 33 sec</p>
        </div>
        <div>
          <video
            ref={video}
            aria-label="CallFlow walkthrough with captions"
            className="block aspect-video w-full rounded-2xl border border-slate-200 bg-slate-900 shadow-lg"
            src={videoUrl}
            poster="/callflow-walkthrough.jpg"
            playsInline
            preload="none"
            controls
            onError={() => setFailed(true)}
          />
          {failed && (
            <p role="alert" className="mt-3 text-sm text-slate-700">
              Playback failed. <a href={videoUrl} className="text-brand-700 underline">Open the video directly</a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
