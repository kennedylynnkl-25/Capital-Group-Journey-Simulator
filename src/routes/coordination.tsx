import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, MessageSquare, Pause, RefreshCw, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Wordmark } from '@/components/map/Wordmark';
import { StageFeedback } from '@/components/journey/Feedback';
import { useFeedback } from '@/lib/map/feedback';

const defaultHypothesis = 'Prioritize the requested human discussion, keep useful webinar preparation, and review whether model education should change or pause under agreed contact policy.';
const options = [
  { value: 'continue', label: 'Continue', icon: Check, style: 'bg-success/10 text-success border-success/30' },
  { value: 'pause', label: 'Pause', icon: Pause, style: 'bg-secondary text-primary border-border' },
  { value: 'change', label: 'Change', icon: RefreshCw, style: 'bg-accent text-sky border-sky/30' },
] as const;
const journeys = [
  { key: 'education', title: 'Model education', icon: BookOpen, context: 'The advisor is exploring resources on model portfolios.', initial: 'continue', effects: {
    continue: { why: 'The education is still useful and supports the requested discussion without duplicating preparation.', title: 'Keep the education moving', audience: 'Useful, reviewed model education remains in the proposed plan.', team: 'Keep reviewed education only under validated configuration and agreed contact policy.' },
    pause: { why: 'The meeting may cover the same material; discuss holding extra education while the next need is clarified.', title: 'Hold new education touches', audience: 'New touches in this education journey are proposed to wait.', team: 'Review this focused pause alongside the meeting request; do not assume a global suppression or contact cap.' },
    change: { why: 'The meeting request reveals a more specific question, so the next resource should address that topic.', title: 'Connect education to the meeting', audience: 'The next resource is adapted around the requested conversation.', team: 'Adapt the resource to the discussion topic; changed content follows independent review.' },
  } },
  { key: 'webinar', title: 'Webinar registration', icon: CalendarDays, context: 'The advisor has registered for a webinar on the same topic.', initial: 'continue', effects: {
    continue: { why: 'The advisor is registered and still needs useful joining information, even with a separate meeting request.', title: 'Keep webinar preparation', audience: 'Useful joining information remains in the proposed plan.', team: 'Keep practical joining information only under validated configuration and agreed contact policy.' },
    pause: { why: 'Preparation may conflict with the agreed next step; review the impact before holding information the advisor may need.', title: 'Hold new webinar touches', audience: 'New preparation touches are proposed to wait; registration is not cancelled.', team: 'Review the impact of holding preparation; do not assume a global suppression or contact cap.' },
    change: { why: 'Webinar and meeting preparation cover the same topic; align them rather than repeat the same material.', title: 'Align preparation with the meeting', audience: 'Webinar preparation is adapted around the requested conversation.', team: 'Coordinate preparation with the meeting topic; changed content follows independent review.' },
  } },
  { key: 'meeting', title: 'New meeting request', icon: MessageSquare, context: 'The advisor now requests a conversation. Nothing is booked yet.', initial: 'change', effects: {
    continue: { why: 'The advisor has explicitly asked for a conversation; Sales can prepare a relevant human response.', title: 'Prepare a human response', audience: 'A relevant human response is proposed using the requested topic.', team: 'Sales prepares a relevant response using the topic the advisor requested.' },
    pause: { why: 'The topic or next step needs human clarification. Discuss the cost of delaying a requested response and who resolves it.', title: 'The requested response waits', audience: 'The requested human response is delayed; the meeting is not yet booked.', team: 'Discuss the relationship impact and who should resolve the delay.' },
    change: { why: 'Sales needs the education and webinar context together so the conversation builds on, rather than repeats, them.', title: 'Coordinate the conversation', audience: 'The requested discussion is considered alongside education and the webinar.', team: 'Sales checks the topic and agreed next step; coordinate preparation with the other journeys.' },
  } },
] as const;

export const Route = createFileRoute('/coordination')({
  validateSearch: (s: Record<string, unknown>): { session?: string | undefined; education?: string | undefined; webinar?: string | undefined; meeting?: string | undefined; hypothesis?: string | undefined; back?: string | undefined } => ({
    back: typeof s['back'] === 'string' && s['back'].startsWith('/scenario/') ? s['back'] : undefined,
    session: typeof s['session'] === 'string' ? s['session'] : undefined,
    education: typeof s['education'] === 'string' ? s['education'] : 'continue',
    webinar: typeof s['webinar'] === 'string' ? s['webinar'] : 'continue',
    meeting: typeof s['meeting'] === 'string' ? s['meeting'] : 'change',
    hypothesis: typeof s['hypothesis'] === 'string' ? s['hypothesis'] : defaultHypothesis,
  }),
  head: () => ({ meta: [
    { title: 'Coordinate an advisor’s next steps — MAP Journey Simulator' },
    { name: 'description', content: 'Compare how continuing, pausing or changing education, webinar preparation and a requested meeting affects one advisor and the teams.' },
    { property: 'og:title', content: 'Coordinate an advisor’s next steps — MAP Journey Simulator' },
    { property: 'og:description', content: 'A visual cross-journey example with proposed audience effects and coordinated team actions.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Coordination,
});

function Coordination() {
  const raw = Route.useSearch();
  const search = { ...raw, education: raw.education ?? 'continue', webinar: raw.webinar ?? 'continue', meeting: raw.meeting ?? 'change', hypothesis: raw.hypothesis ?? defaultHypothesis };
  const fb = useFeedback('coordination', search.session, { education: search.education, webinar: search.webinar, meeting: search.meeting });
  const nav = useNavigate({ from: '/coordination' });
  const value = (key: 'education' | 'webinar' | 'meeting') => options.find(option => option.value === search[key])?.value ?? 'continue';

  return <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
    <Link to="/" search={{ session: search.session }}><Wordmark /></Link>
    {search.back ? <Button asChild variant="outline" size="sm" className="mt-4"><a href={search.back}><ArrowLeft className="size-4" />Back to journeys</a></Button>
      : <Button asChild variant="outline" size="sm" className="mt-4"><Link to="/" search={{ session: search.session }}><ArrowLeft className="size-4" />Back to journeys</Link></Button>}
    <header className="mt-8 border-b pb-6">
      <p className="eyebrow text-sky">Cross-journey example · Illustrative / for discussion</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-normal text-primary sm:text-4xl">Coordinate an advisor’s next steps <br />with this Cross-Journey Simulator<br /></h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">One advisor, one topic, three connected journeys: model education, a webinar <br />registration and a new meeting request.<br /></p>
      <div className="mt-5 flex items-center gap-3 text-sm text-primary"><UserRound className="size-5 shrink-0 text-sky" /><span>The relationship connects all three; each journey still needs accountability for its own outcome.</span></div>
    </header>

    <section className="mt-6 border-b pb-6" aria-label="Journey overlap">
      <h2 className="text-xl font-semibold text-primary">Where the journeys overlap</h2>
      <p className="mt-2 text-sm text-muted-foreground">The same advisor is learning, registered and asking for a conversation about the same topic—not three separate people.</p>
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-0">
        {journeys.map(journey => <div key={journey.key} className="relative flex flex-col items-center px-3 text-center">
          <journey.icon className="size-6 text-sky" aria-hidden="true" />
          <h3 className="mt-2 text-sm font-semibold text-primary">{journey.title}</h3>
          <p className="mt-2 max-w-xs text-xs text-muted-foreground">{journey.context}</p>
          <p className="mt-3 text-xs font-semibold text-success" aria-live="polite">{options.find(o => o.value === value(journey.key))?.label}: {journey.effects[value(journey.key)].title}</p>
          <div aria-hidden="true" className="mt-3 h-6 w-px bg-sky/40" />
        </div>)}
      </div>
      <div aria-hidden="true" className="mx-auto hidden h-5 w-2/3 border-x border-t border-sky/40 sm:block" />
      <div className="mx-auto flex max-w-xl flex-col items-center border-y border-sky/30 bg-secondary px-4 py-4 text-center">
        <UserRound className="size-6 text-primary" aria-hidden="true" />
        <h3 className="mt-2 text-base font-semibold text-primary">One advisor · one shared topic</h3>
        <p className="mt-2 text-sm text-muted-foreground">Model portfolio resources + webinar preparation + a requested discussion</p>
        <p className="mt-3 border-t pt-3 text-xs text-primary">Overlap to discuss: repeated material, competing next steps and what Sales needs to know. Overlap alone does not require a pause.</p>
      </div>
    </section>

    <div className="mt-6 grid gap-4 lg:grid-cols-3">
      {journeys.map(journey => {
        const selected = value(journey.key);
        const option = options.find(item => item.value === selected) ?? options[0];
        const effect = journey.effects[selected];
        const Icon = journey.icon;
        const StatusIcon = option.icon;
        return <section key={journey.key} aria-label={journey.title} className="flex flex-col rounded-lg border bg-card">
          <div className="flex items-center gap-3 border-b px-5 py-4"><Icon className="size-5 shrink-0 text-sky" /><h2 className="text-base font-semibold text-primary">{journey.title}</h2></div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-semibold uppercase text-muted-foreground">What’s happening now</p>
            <p className="mt-2 min-h-16 text-sm">{journey.context}</p>
            <p className="mt-4 text-xs font-semibold text-primary">Reasons to consider each choice · for discussion</p>
            <div className="mt-3 grid gap-2" role="group" aria-label={`${journey.title} proposal`}>
              {options.map(item => <Button key={item.value} variant={selected === item.value ? 'default' : 'outline'} className="h-auto items-start justify-start gap-2 whitespace-normal px-3 py-3 text-left" aria-pressed={selected === item.value} onClick={() => nav({ search: previous => ({ ...previous, [journey.key]: item.value }), resetScroll: false })}><item.icon className="mt-0.5 size-4 shrink-0" /><span><span className="block text-sm font-semibold">{item.label}</span><span className="mt-1 block text-xs font-normal leading-relaxed">{journey.effects[item.value].why}</span></span></Button>)}
            </div>
            <div className="flex items-center gap-2 py-4 text-xs text-muted-foreground"><ArrowDown className="size-4" />Proposed next step</div>
            <div className={`flex items-center gap-2 border-l-2 px-3 py-2 text-sm font-semibold ${option.style}`}><StatusIcon className="size-4 shrink-0" />{effect.title}</div>
            <div className="mt-4 min-h-36" aria-live="polite" aria-atomic="true">
              <p className="text-xs font-semibold text-primary">For the advisor</p><p className="mt-1 text-sm text-muted-foreground">{effect.audience}</p>
              <p className="mt-3 text-xs font-semibold text-primary">Team next action</p><p className="mt-1 text-sm text-muted-foreground">{effect.team}</p>
            </div>
            <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">{selected === journey.initial ? 'Starting example' : `Changed from ${journey.initial === 'continue' ? 'Continue' : 'Change'} → ${option.label}`}</p>
          </div>
        </section>;
      })}
    </div>

    <section className="mt-8 border-y bg-secondary px-5 py-6" aria-label="Combined coordination proposal">
      <h2 className="text-xl font-semibold text-primary">Bring the three journeys together</h2>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <div><h3 className="text-sm font-semibold text-primary">Evidence</h3><p className="mt-2 text-sm text-muted-foreground">Resource interest + webinar registration + an expressed meeting request.</p></div>
        <ArrowRight className="hidden size-5 self-center text-sky lg:block" aria-hidden="true" />
        <div><h3 className="text-sm font-semibold text-primary">Human coordination decision</h3><ul className="mt-2 space-y-2 text-sm" aria-live="polite">{journeys.map(journey => <li key={journey.key} className="flex justify-between gap-3"><span>{journey.title}</span><span className="font-semibold text-sky">{options.find(option => option.value === value(journey.key))?.label}</span></li>)}</ul></div>
        <ArrowRight className="hidden size-5 self-center text-sky lg:block" aria-hidden="true" />
        <div><h3 className="text-sm font-semibold text-primary">Sales context & next action</h3><p className="mt-2 text-sm text-muted-foreground" aria-live="polite">{journeys[2].effects[value('meeting')].team} Carry the education topic and webinar registration together into Sales context, then return the agreed outcome.</p></div>
      </div>
      <details className="mt-5 border-t pt-4"><summary className="cursor-pointer text-sm font-semibold text-primary">Coordination, accountability & contact-policy boundaries</summary><div className="mt-3 space-y-3 text-sm text-muted-foreground"><p>Audience coordination resolves conflicts across journeys; the team accountable for the single journey evaluates its outcome. Who holds each and whether one person holds both remain open.</p><p>No response from one journey is not a new permission or suitability decision. No contact threshold or automatic priority rule is supplied. Pausing touches does not cancel registration or establish a global suppression.</p><p>Configured deterministic execution follows validated rules and agreed contact policy. Humans decide exceptions and changes, not autonomous AI. These are proposals, not live changes or CG project sign-off.</p></div></details>
    </section>

    <div className="mt-6"><StageFeedback key={search.session??'legacy'} sessionScoped={!!search.session} stage={0} summary={fb.summary.find(x => x.stage === 0)} mine={fb.mine.find(x => x.stage === 0)} status={fb.status} submit={fb.submit} remove={fb.remove} /></div>
  </main>;
}
