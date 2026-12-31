import { useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ChartNoAxesCombined, Headset, History, ListOrdered, Phone, Play, Plus } from 'lucide-react';
import { DemoButton } from '../landing/components/SiteLayout';
import { DemoVideo } from '../landing/components/DemoVideo';

const features = [
  { icon: ListOrdered, title: 'Call queue', text: 'See who’s waiting and which calls are already in progress.' },
  { icon: Headset, title: 'Agent assignment', text: 'Find an available teammate and hand over the call.' },
  { icon: History, title: 'Customer history', text: 'Pick up where the last call ended with shared notes.' },
  { icon: ChartNoAxesCombined, title: 'Team insights', text: 'Track call volume, missed calls and handling time.' },
];

const questions = [
  ['Can I try CallFlow without an account?', 'Yes. Open the interactive demo to explore a sample support queue. You can assign calls, add notes and update customer records.'],
  ['Does CallFlow make or receive calls?', 'Your team uses its existing phone system. CallFlow keeps track of who called, who’s helping and what happened next.'],
  ['What happens when a customer calls back?', 'Search for the customer by name, phone number or email. Open their history to read notes from previous calls before logging the new one.'],
  ['Will the demo save my changes?', 'Demo changes stay in this tab and reset when you reload or exit the demo. Use sample details when you try it.'],
];

const waveform = [
  4, 9, 14, 7, 20, 28, 15, 9, 17, 23, 10, 5, 8, 4, 12, 21, 34, 26, 15, 28, 18, 9, 6, 13,
  8, 5, 11, 17, 25, 17, 12, 5, 10, 18, 29, 36, 22, 15, 27, 18, 9, 5, 12, 17, 10, 5, 8, 4,
];

function DashboardPreview() {
  return (
    <div className="dashboard-preview">
      <div className="dashboard-frame">
        <img
          width="2224"
          height="1400"
          alt="CallFlow dashboard showing the active queue, call volume and calls by status"
          src="/hero-dashboard.webp"
        />
      </div>
      <div className="call-sample" aria-hidden="true">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <Phone size={16} fill="currentColor" />
          </span>
          <span className="text-sm font-bold tracking-tight">Call in progress</span>
          <span className="ml-auto text-xs font-medium tabular-nums text-slate-500">02:34</span>
        </div>
        <div className="mt-3 flex h-9 items-center justify-between">
          {waveform.map((height, index) => (
            <span key={index} style={{ height, animationDelay: `-${index * 0.13}s` }} className="wave-bar" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const { hash } = useLocation();
  const video = useRef<HTMLVideoElement>(null);
  const [tourOpened, setTourOpened] = useState(false);

  // Keep existing bookmarks pointing to the appropriate public page.
  if (['#architecture', '#benchmarks', '#api-overview'].includes(hash)) {
    return <Navigate replace to={`/developers${hash}`} />;
  }
  if (hash === '#evolution') return <Navigate replace to="/showcase" />;

  function watchTour() {
    const player = video.current;
    if (!player) return;
    setTourOpened(true);
    player.scrollIntoView({ block: 'center' });
    player.focus({ preventScroll: true });
    void player.play().catch(() => {
      // Native controls remain available if autoplay is blocked.
    });
  }

  return (
    <>
      <section className="site-width hero">
        <div>
          <h1>Every call,<br /><span className="text-brand-600">under control.</span></h1>
          <p>
            Manage your support queue, assign calls to teammates and keep every customer’s history in one place.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <DemoButton />
            <button className="site-button secondary" onClick={watchTour}>
              <Play size={16} fill="currentColor" aria-hidden="true" /> Watch tour
            </button>
          </div>
        </div>
        <DashboardPreview />
      </section>

      <section id="features" className="site-width feature-row" aria-label="CallFlow features">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title}>
            <div className="grid size-11 place-items-center rounded-xl bg-[#edf2ff] text-brand-600">
              <Icon size={23} strokeWidth={1.85} aria-hidden="true" />
            </div>
            <h2 className="mb-1.5 mt-4 text-xl font-bold tracking-[-.035em]">{title}</h2>
            <p className="max-w-[28ch] text-[15px] leading-relaxed text-slate-600">{text}</p>
          </div>
        ))}
      </section>

      <DemoVideo video={video} opened={tourOpened} onPlay={watchTour} />

      <section id="faq" className="site-width grid gap-8 py-16 md:grid-cols-[2fr_3fr] lg:py-28">
        <h2 className="site-heading">Common questions</h2>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question} className="group border-b border-slate-200 first:border-t">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold tracking-[-.025em] hover:text-brand-600">
                {question}
                <Plus aria-hidden="true" className="shrink-0 text-brand-600 group-open:rotate-45 motion-safe:transition-transform" size={22} />
              </summary>
              <p className="max-w-prose pb-6 leading-relaxed text-slate-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
