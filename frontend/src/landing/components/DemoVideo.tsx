import { useState, type RefObject } from 'react';
import { Play } from 'lucide-react';

const videoUrl = '/callflow-tour-75.mp4';

interface DemoVideoProps {
  video: RefObject<HTMLVideoElement>;
  opened: boolean;
  onPlay: () => void;
}

export function DemoVideo({ video, opened, onPlay }: DemoVideoProps) {
  const [failed, setFailed] = useState(false);
  const showCover = !opened && !failed;

  return (
    <section id="walkthrough" aria-labelledby="walkthrough-title" className="bg-[#f3f6ff]">
      <div className="site-width max-w-[1040px] py-16 lg:py-24">
        <div className="mb-9 text-center">
          <p className="mb-4 text-sm font-semibold text-brand-700">Video walkthrough · 1 min 15 sec</p>
          <h2 id="walkthrough-title" className="site-heading">When a customer calls back</h2>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-lg leading-relaxed text-slate-600">
            See how Priya uses Jordan’s call notes to answer Elena’s question without asking her to start over.
          </p>
        </div>
        <div className="mx-auto max-w-[140svh]">
          <div className="tour-player relative rounded-2xl bg-slate-900 shadow-xl shadow-blue-950/15">
            <video
              ref={video}
              tabIndex={showCover ? -1 : 0}
              aria-label="CallFlow walkthrough with captions"
              className="block aspect-video w-full scroll-mt-[73px] rounded-2xl"
              src={videoUrl}
              poster="/tour-poster.webp"
              playsInline
              preload="none"
              controls={!showCover}
              onError={() => setFailed(true)}
            />
            {showCover && (
              <button
                type="button"
                aria-label="Play tour — Two agents. One answer. (1 minute 15 seconds)"
                className="tour-cover absolute inset-0 rounded-2xl"
                onClick={onPlay}
              >
                <span className="tour-play" aria-hidden="true">
                  <Play fill="currentColor" strokeWidth={1.5} />
                </span>
                <span className="tour-caption" aria-hidden="true">
                  Play tour <span>1:15</span>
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
      </div>
    </section>
  );
}
