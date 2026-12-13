import SideEffectPicker from '../components/side-effect-picker';
import DateField from '../components/date-field';
import { useState } from 'react';
import { Download, Save } from 'lucide-react';
import { useTracker } from '../context/tracker-context';
import { PageHeading } from '../components/ui';
import { formatDate, offsetDay } from '../lib/dates';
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
    const [log, setLog] = useState(() => state.logs[date] || blank);
    return (
        <form
            className="p-[23px] card form"
            onSubmit={(e) => {
                e.preventDefault();
                if (update((s) => ({ ...s, logs: { ...s.logs, [date]: log } })))
                    toast('Daily check-in saved.');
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
            <button className="primary self-start">
                <Save size={15} />
                Save check-in
            </button>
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

export default function Journal() {
    const { date, setDate } = useTracker();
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
                <CheckIn key={date} date={date} />
                <Report key={'report-' + date} date={date} />
            </div>
        </>
    );
}
