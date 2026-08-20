/** Health-recovery timeline + derived stats for a quit-smoking profile. */

export type Profile = {
  quitDate: string;      // ISO
  cigsPerDay: number;
  pricePerPack: number;
  cigsPerPack: number;
  currency: string;
  name?: string;
};

export const DEFAULT_PROFILE: Profile = {
  quitDate: new Date().toISOString(),
  cigsPerDay: 15,
  pricePerPack: 9,
  cigsPerPack: 20,
  currency: "$",
};

/** Minutes of life expectancy commonly cited as lost per cigarette. */
const MINUTES_PER_CIG = 11;
/** Milligrams of tar per cigarette (rough average, filtered). */
const TAR_MG_PER_CIG = 10;

export type Milestone = {
  id: string;
  /** hours since quitting */
  at: number;
  label: string;
  title: string;
  body: string;
  organ: "heart" | "blood" | "lungs" | "brain" | "senses" | "body";
};

export const MILESTONES: Milestone[] = [
  { id: "m20", at: 0.33, label: "20 minutes", title: "Pulse settles", organ: "heart",
    body: "Heart rate and blood pressure drop back toward your baseline. The first repair starts before you've finished a coffee." },
  { id: "m8h", at: 8, label: "8 hours", title: "Oxygen returns", organ: "blood",
    body: "Carbon monoxide in your blood halves. Red cells start carrying oxygen instead of exhaust." },
  { id: "m24", at: 24, label: "24 hours", title: "Heart attack risk falls", organ: "heart",
    body: "Excess carbon monoxide is gone and the risk of a heart attack has already begun to decline." },
  { id: "m48", at: 48, label: "48 hours", title: "Taste & smell wake up", organ: "senses",
    body: "Nerve endings damaged by smoke start regrowing. Food stops tasting like a rumour." },
  { id: "m72", at: 72, label: "72 hours", title: "Airways relax", organ: "lungs",
    body: "Bronchial tubes loosen, breathing gets easier, and nicotine is fully out of your system. Peak cravings — and the last of them." },
  { id: "w2", at: 24 * 14, label: "2 weeks", title: "Circulation improves", organ: "body",
    body: "Blood flow and lung function climb up to 30%. Walking upstairs stops being a negotiation." },
  { id: "m1", at: 24 * 30, label: "1 month", title: "Cilia regrow", organ: "lungs",
    body: "The tiny hairs that sweep your lungs clean are back on duty. Coughing and sinus congestion fade." },
  { id: "m3", at: 24 * 90, label: "3 months", title: "Lung capacity up", organ: "lungs",
    body: "Measurable lung function gains. Endurance is noticeably different from the person you were in week one." },
  { id: "m9", at: 24 * 274, label: "9 months", title: "Breath is yours", organ: "lungs",
    body: "Shortness of breath and chronic cough largely resolve. Lungs are markedly better at fighting infection." },
  { id: "y1", at: 24 * 365, label: "1 year", title: "Heart risk halved", organ: "heart",
    body: "Your risk of coronary heart disease is about half that of someone still smoking." },
  { id: "y5", at: 24 * 365 * 5, label: "5 years", title: "Stroke risk normalises", organ: "brain",
    body: "Arteries widen again. Stroke risk approaches that of a person who never smoked." },
  { id: "y10", at: 24 * 365 * 10, label: "10 years", title: "Cancer risk halved", organ: "lungs",
    body: "Lung cancer death risk is roughly half a continuing smoker's. Precancerous cells have been replaced." },
  { id: "y15", at: 24 * 365 * 15, label: "15 years", title: "Baseline restored", organ: "body",
    body: "Coronary heart disease risk matches a never-smoker's. The ledger is, statistically, closed." },
];

export type Stats = {
  msSmokeFree: number;
  days: number; hours: number; minutes: number; seconds: number;
  totalDays: number;
  cigsAvoided: number;
  moneySaved: number;
  moneyPerYear: number;
  lifeMinutes: number;
  tarAvoided: number;      // mg
  nextMilestone: Milestone | null;
  lastMilestone: Milestone | null;
  milestoneProgress: number; // 0..1 toward next
  healthScore: number;       // 0..1 overall recovery
  reached: Set<string>;
};

export function computeStats(p: Profile, now = Date.now()): Stats {
  const start = new Date(p.quitDate).getTime();
  const ms = Math.max(0, now - start);
  const totalHours = ms / 3.6e6;
  const totalDays = ms / 8.64e7;

  const cigsAvoided = (p.cigsPerDay / 24) * totalHours;
  const perCig = p.pricePerPack / Math.max(1, p.cigsPerPack);
  const moneySaved = cigsAvoided * perCig;
  const moneyPerYear = p.cigsPerDay * 365 * perCig;

  const reached = new Set(MILESTONES.filter((m) => totalHours >= m.at).map((m) => m.id));
  const nextIdx = MILESTONES.findIndex((m) => totalHours < m.at);
  const nextMilestone = nextIdx === -1 ? null : MILESTONES[nextIdx];
  const lastMilestone = nextIdx === -1 ? MILESTONES[MILESTONES.length - 1] : nextIdx === 0 ? null : MILESTONES[nextIdx - 1];
  const prevAt = lastMilestone?.at ?? 0;
  const milestoneProgress = nextMilestone
    ? Math.min(1, (totalHours - prevAt) / (nextMilestone.at - prevAt))
    : 1;

  // Recovery curve: fast early gains, long tail to 15 years.
  const healthScore = 1 - Math.exp(-totalDays / 900) * 0.82 - 0.18 * Math.exp(-totalDays / 21);

  return {
    msSmokeFree: ms,
    days: Math.floor(ms / 8.64e7),
    hours: Math.floor(ms / 3.6e6) % 24,
    minutes: Math.floor(ms / 6e4) % 60,
    seconds: Math.floor(ms / 1000) % 60,
    totalDays,
    cigsAvoided,
    moneySaved,
    moneyPerYear,
    lifeMinutes: cigsAvoided * MINUTES_PER_CIG,
    tarAvoided: cigsAvoided * TAR_MG_PER_CIG,
    nextMilestone,
    lastMilestone,
    milestoneProgress,
    healthScore: Math.max(0, Math.min(1, healthScore)),
    reached,
  };
}

export function formatMoney(v: number, currency = "$") {
  return currency + v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDuration(mins: number) {
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  if (d > 0) return `${d}d ${h}h`;
  const m = Math.floor(mins % 60);
  return `${h}h ${m}m`;
}

export function humanize(hours: number) {
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 48) return `${Math.round(hours)} hours`;
  if (hours < 24 * 60) return `${Math.round(hours / 24)} days`;
  if (hours < 24 * 365) return `${Math.round(hours / 24 / 30)} months`;
  return `${Math.round(hours / 24 / 365)} years`;
}

/** The shape of a craving: fast rise, short crest, long decay. Peaks near t=0.3. */
export function cravingCurve(t: number) {
  const rise = 1 - Math.exp(-t * 11);
  const decay = Math.exp(-Math.max(0, t - 0.26) * 3.4);
  return Math.max(0, Math.min(1, rise * decay));
}
