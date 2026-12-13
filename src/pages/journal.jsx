import SideEffectPicker from '../components/side-effect-picker';
import DateField from '../components/date-field';
import { useRef, useState } from 'react';
import { BookOpen, ChevronRight, Download, Pencil, Save } from 'lucide-react';
import SummaryBanner from '../components/summary-banner';
import { useTracker } from '../context/tracker-context';
import { PageHeading } from '../components/ui';
import { dateKey, formatDate, offsetDay } from '../lib/dates';
import { scheduleFor } from '../lib/tracker';
import { downloadFile } from '../lib/storage';

const scales = {
    pain: ['None or minimal', 'Mild', 'Moderate', 'Severe', 'Very severe'],
    balance: ['Very unsteady', 'Unsteady', 'Fair', 'Steady', 'Very steady'],
    energy: ['Very low', 'Low', 'Moderate', 'High', 'Very high'],
};
const blank = { pain: 0, balance: 0, energy: 0, effects: [], note: '' };

function CheckIn({ date }) {
    const { state, update, toast } = useTracker();
    const saved = state.logs[date];
    const [draft, setLog] = useState(null);
    if (saved && !draft) {
        return (
            <section className="card grid gap-5 p-[23px]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2>Daily check-in</h2>
                    <button className="secondary" onClick={() => setLog(saved)}>
                        <Pencil size={15} /> Edit check-in
                    </button>
                </div>
                <dl className="grid grid-cols-[repeat(auto-fit,minmax(115px,1fr))] gap-3">
                    {Object.entries(scales).map(([field, descriptions]) => (
                        <div key={field} className="rounded-lg bg-subtle p-3">
                            <dt className="text-xs font-semibold capitalize text-muted">{field}</dt>
                            <dd className="mt-1 font-semibold">
                                {saved[field]
                                    ? `${saved[field]}/5 · ${descriptions[saved[field] - 1]}`
                                    : 'Unrated'}
                            </dd>
                        </div>
                    ))}
                </dl>
                <div>
                    <h3>Side effects</h3>
                    {saved.effects.length ? (
                        <ul className="mt-2 flex flex-wrap gap-2">
                            {saved.effects.map((effect) => (
                                <li
                                    key={effect}
                                    className="max-w-full wrap-anywhere rounded-full bg-soft px-3 py-1 text-sm text-accent"
                                >
                                    {effect}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>None recorded</p>
                    )}
                </div>
                <div>
                    <h3>Notes</h3>
                    <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
                        {saved.note || 'No notes recorded'}
                    </p>
                </div>
            </section>
        );
    }
    const log = draft ?? blank;
    return (
        <form
            className="p-[23px] card form"
            onSubmit={(e) => {
                e.preventDefault();
                if (update((s) => ({ ...s, logs: { ...s.logs, [date]: log } }))) {
                    setLog(null);
                    toast('Daily check-in saved.');
                }
            }}
        >
            <h2>Daily check-in</h2>
            {Object.entries(scales).map(([field, descriptions]) => (
                <fieldset key={field}>
                    <legend className="capitalize">{field}</legend>
                    <div className="grid grid-cols-5 gap-1 max-w-[460px] mt-2 ratings">
                        {descriptions.map((description, index) => {
                            const n = index + 1;
                            return (
                                <button
                                    className="border border-line rounded-lg flex flex-col items-center gap-[3px] py-1.5 px-0.5"
                                    type="button"
                                    key={n}
                                    aria-label={field + ' ' + n + ' of 5, ' + description}
                                    aria-pressed={log[field] === n}
                                    onClick={() => setLog({ ...log, [field]: log[field] === n ? 0 : n })}
                                >
                                    <strong>{n}</strong>
                                    <span>{description}</span>
                                </button>
                            );
                        })}
                    </div>
                </fieldset>
            ))}
            <SideEffectPicker selected={log.effects} onChange={(effects) => setLog({ ...log, effects })} />
            <label className="field">
                <span>Notes</span>
                <textarea
                    rows="3"
                    value={log.note}
                    onChange={(e) => setLog({ ...log, note: e.target.value })}
                    placeholder="How did you feel?"
                />
            </label>
            <div className="flex flex-wrap gap-2">
                {saved && (
                    <button type="button" className="secondary" onClick={() => setLog(null)}>
                        Cancel
                    </button>
                )}
                <button className="primary">
                    <Save size={15} />
                    Save check-in
                </button>
            </div>
        </form>
    );
}

function Report({ date }) {
    const { state } = useTracker();
    const [from, setFrom] = useState(offsetDay(date, -29));
    const [to, setTo] = useState(date);
    function exportReport(e) {
        e.preventDefault();
        const lines = ['MedTrack · Care summary', from + ' to ' + to, ''];
        let total = 0;
        let taken = 0;
        for (let day = from; day <= to; day = offsetDay(day, 1)) {
            const doses = scheduleFor(state, day);
            const log = state.logs[day];
            if (doses.length || log) {
                const count = doses.filter((row) => row.taken).length;
                lines.push(formatDate(day) + ' · ' + count + '/' + doses.length + ' doses logged');
                total += doses.length;
                taken += count;
                if (log) {
                    for (const [field, descriptions] of Object.entries(scales)) {
                        const score = log[field];
                        if (score) lines.push(field + ': ' + score + '/5 (' + descriptions[score - 1] + ')');
                    }
                    if (log.effects.length) lines.push('Side effects: ' + log.effects.join(', '));
                    if (log.note) lines.push('Notes: ' + log.note);
                }
                lines.push('');
            }
            if (day === to) break;
        }
        lines.splice(2, 0, 'Logged doses: ' + taken + ' of ' + total);
        downloadFile(lines.join('\n'), 'text/plain;charset=utf-8', 'medtrack-summary-' + to + '.txt');
    }
    return (
        <form className="p-[23px] card form" onSubmit={exportReport}>
            <h2>Care summary</h2>
            <p>Download dose totals and symptom notes for your appointment.</p>
            <label className="field">
                From
                <DateField required max={to} value={from} onChange={setFrom} />
            </label>
            <label className="field">
                Through
                <DateField
                    required

                    min={from}
                    max="9999-12-31"
                    value={to}
                    onChange={setTo}
                />
            </label>
            <button className="secondary">
                <Download size={15} />
                Download summary
            </button>
        </form>
    );
}

function RecentCheckIns({ logs, selected, onSelect }) {
    const today = dateKey();
    const days = Array.from({ length: 10 }, (_, index) => offsetDay(today, -index)).filter(
        (day) => logs[day],
    );
    return (
        <section className="card p-[23px]">
            <h2>Recent check-ins</h2>
            <p className="mt-1 text-xs">Last 10 days</p>
            {days.length ? (
                <ul className="mt-3 divide-y divide-line">
                    {days.map((day) => (
                        <li key={day}>
                            <button
                                type="button"
                                aria-current={day === selected ? 'date' : undefined}
                                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-3 text-left hover:bg-subtle aria-[current=date]:bg-soft"
                                onClick={() => onSelect(day)}
                            >
                                <time dateTime={day}>
                                    {formatDate(day, { weekday: 'short', month: 'short', day: 'numeric' })}
                                </time>
                                <ChevronRight size={15} aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-3">No check-ins saved in the last 10 days.</p>
            )}
        </section>
    );
}

export default function Journal() {
    const { state, date, setDate } = useTracker();
    const entry = useRef(null);
    return (
        <>
            <PageHeading
                title="Health journal"
                description="Track how you feel alongside your medication history."
            >
                <DateField
                    aria-label="Journal date"

                    value={date}
                    onChange={setDate}
                />
            </PageHeading>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(255px,30%)] items-start gap-5.5 compact-layout:grid-cols-[minmax(0,1fr)_248px] compact-layout:gap-[15px] phone:grid-cols-1">
                <div className="grid min-w-0 gap-5">
                    <SummaryBanner
                        icon={BookOpen}
                        label="Journal entry"
                        title={state.logs[date] ? 'Check-in saved' : 'No check-in yet'}
                        image="/journal-banner.webp"
                    >
                        <p className="text-xs text-white/85">
                            {formatDate(date, {
                                weekday: 'long',
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                            })}
                        </p>
                    </SummaryBanner>
                    <div ref={entry} tabIndex={-1}>
                        <CheckIn key={date} date={date} />
                    </div>
                </div>
                <aside className="grid min-w-0 gap-5">
                    <Report key={'report-' + date} date={date} />
                    <RecentCheckIns
                        logs={state.logs}
                        selected={date}
                        onSelect={(day) => {
                            setDate(day);
                            entry.current?.focus({ preventScroll: true });
                            entry.current?.scrollIntoView({ block: 'start' });
                        }}
                    />
                </aside>
            </div>
        </>
    );
}
