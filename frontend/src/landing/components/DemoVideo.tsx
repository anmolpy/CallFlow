import { useState, type RefObject } from 'react';

const videoUrl = '/callflow-tour-v2.mp4';

export function DemoVideo({ video }: { video: RefObject<HTMLVideoElement> }) {
  const [failed, setFailed] = useState(false);

  return (
    <section id="walkthrough" aria-labelledby="walkthrough-title" className="bg-[#f3f6ff]">
      <div className="site-width max-w-[1040px] py-16 lg:py-24">
        <div className="mb-9 text-center">
          <p className="mb-4 text-sm font-semibold text-brand-700">Video walkthrough · 2 min 33 sec</p>
          <h2 id="walkthrough-title" className="site-heading">When a customer calls back</h2>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-lg leading-relaxed text-slate-600">
            See how Priya uses Jordan’s call notes to answer Elena’s question without asking her to start over.
          </p>
        </div>
        <div className="mx-auto max-w-[140svh]">
          <video
            ref={video}
            tabIndex={0}
            aria-label="CallFlow walkthrough with captions"
            className="block aspect-video w-full scroll-mt-[73px] rounded-2xl border border-slate-200 bg-slate-900 shadow-lg"
            src={videoUrl}
            poster="/callflow-walkthrough.jpg"
            playsInline
            preload="none"
            controls
            onError={() => setFailed(true)}
          />
          <a href="/callflow-tour-transcript.txt" className="mt-4 inline-block text-sm font-semibold text-brand-700 hover:underline">
            Read the transcript
          </a>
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
