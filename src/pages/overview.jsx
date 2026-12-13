import DateField from '../components/date-field';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Activity,
    ArrowRight,
    CalendarClock,
    Check,
    CheckCheck,
    Clock3,
    ListChecks,
    Plus,
} from 'lucide-react';
import { useTracker } from '../context/tracker-context';
import { dateKey, daysBetween, formatDate, formatTime, offsetDay } from '../lib/dates';
import { quantityLabel, scheduleFor, slots } from '../lib/tracker';
import { Empty, MedicineIcon, PageHeading, slotIcons, Stepper } from '../components/ui';
import Calendar from '../components/calendar';

const slotBackground = {
    morning: 'bg-[#faf6eb]',
    afternoon: 'bg-[#f8f2ea]',
    evening: 'bg-[#f1eff7]',
};

function Progress({ total, taken }) {
    const percent = total ? Math.round((100 * taken) / total) : 0;
    return (
        <section className="relative isolate overflow-hidden rounded-2xl bg-primary text-white min-h-[190px] flex items-center wide-screen:min-h-[215px] phone:min-h-40">
            <img
                className="pointer-events-none absolute inset-y-0 right-0 h-full w-[44%] object-cover -z-1 hero-art"
                src="/medicine-still-life.jpg"
                alt=""
            />
            <div className="pt-6.5 pr-4 pb-6.5 pl-[27px] w-[56%] wide-screen:pl-8.5 compact-layout:pl-5 phone:py-5 progress-copy">
                <div className="eyebrow">
                    <Activity size={15} />
                    Daily progress
                </div>
                <h2 className="text-[clamp(22px,2.2vw,36px)] leading-[1.2] mt-[13px] mx-0 mb-[15px] font-[690] tracking-[-0.055em] phone:text-[clamp(20px,4.8vw,29px)]">
                    {taken} <span>of</span> {total} doses taken
                </h2>
                <div className="flex items-center gap-3 max-w-[315px] progress-line">
                    <div
                        className="h-1.5 rounded-[20px] flex-1 bg-white/25 overflow-hidden"
                        role="progressbar"
                        aria-label="Daily dose progress"
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <i className="block h-full bg-highlight" style={{ width: percent + '%' }} />
                    </div>
                    <strong className="text-[12px] text-white">{percent}%</strong>
                </div>
                <p className="flex items-center gap-2 mt-[13px] text-white/85 text-[12px]">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-highlight" />
                    {total === 0
                        ? 'No doses scheduled'
                        : total === taken
                          ? 'All doses logged'
                          : total - taken + ' doses remaining'}
                </p>
            </div>
        </section>
    );
}

function Schedule({ doses }) {
    const { state, date, setDate, mark, open } = useTracker();
    const [filter, setFilter] = useState('all');
    return (
        <section className="mt-[27px] phone:mt-5.5">
            <div className="flex items-center justify-between gap-2 schedule-heading">
                <div className="flex items-center gap-[9px] panel-title">
                    <h2>Dose schedule</h2>
                    <span className="count">{doses.length}</span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-muted row">
                    <DateField
                        aria-label="Schedule date"
                        value={date}
                        caption={formatDate(date, { month: 'short', day: 'numeric' })}
                        onChange={setDate}
                    />
                    <Stepper
                        label="day"
                        previous={() => setDate(offsetDay(date, -1))}
                        next={() => setDate(offsetDay(date, 1))}
                    />
                </div>
            </div>
            <div
                className="flex flex-wrap gap-2 mt-[15px] mx-0 mb-[17px] small-phone:gap-[5px] filters"
                aria-label="Filter doses"
            >
                {['all', ...slots].map((slot) => (
                    <button aria-pressed={filter === slot} key={slot} onClick={() => setFilter(slot)}>
                        {slot === 'all' ? 'All doses' : slot}
                    </button>
                ))}
            </div>
            {slots
                .filter((slot) => filter === 'all' || slot === filter)
                .map((slot) => {
                    const rows = doses.filter((row) => row.slot === slot);
                    if (!rows.length) return null;
                    const Icon = slotIcons[slot];
                    const available = rows.filter((row) => row.validDose || row.taken);
                    const all = available.length > 0 && available.every((row) => row.taken);
                    return (
                        <article key={slot} className="overflow-hidden mb-4.5 card">
                            <header
                                className={`flex items-center gap-[11px] border-b border-line px-4.5 py-3.5 text-[#39382d] phone:px-[15px] phone:py-3 ${slotBackground[slot]}`}
                            >
                                <span
                                    className={`grid size-9.5 shrink-0 place-items-center rounded-[10px] ${slot === 'evening' ? 'bg-[#e5dff1] text-[#72618d]' : 'bg-[#f8e8bf] text-[#a26c21]'}`}
                                >
                                    <Icon size={22} />
                                </span>
                                <div>
                                    <h3 className="capitalize">{slot}</h3>
                                    <div className="flex gap-1.5 items-center text-[11px] mt-px text-[#726e5d]">
                                        {formatTime(state.reminders[slot])}
                                        <span>·</span>
                                        {rows.length} doses
                                    </div>
                                </div>
                                <button
                                    className="flex items-center gap-1.5 ml-auto text-[#615e50] font-[610] text-[11px] py-[5px] px-2 rounded-md border border-[#dedbcf] bg-[#ffffff70]"
                                    disabled={!available.length}
                                    onClick={() =>
                                        mark(
                                            available.map((row) => row.key),
                                            !all,
                                        )
                                    }
                                >
                                    <CheckCheck size={15} />
                                    {all ? 'Undo all' : 'Mark all'}
                                </button>
                            </header>
                            {rows.map(({ key, medicine, quantity, note, taken, validDose }) => (
                                <button
                                    className={
                                        'flex items-center text-left w-full gap-[13px] py-3.5 px-[19px] border-b border-b-line min-h-17.5 last:border-b-0 hover:bg-subtle phone:py-3 phone:px-[15px]' +
                                        (taken ? ' taken' : '')
                                    }
                                    key={key}
                                    disabled={!validDose && !taken}
                                    onClick={() => mark([key], !taken)}
                                    aria-pressed={!!taken}
                                    aria-label={
                                        (taken ? 'Undo ' : 'Mark taken ') + medicine.name + ', ' + slot
                                    }
                                >
                                    <MedicineIcon color={medicine.color} />
                                    <span className="min-w-0 dose-info">
                                        <strong className="font-display block text-[14px] tracking-[-0.025em] font-[780] small-phone:text-[13px]">
                                            {medicine.name}{' '}
                                            <small className="font-sans font-medium text-[12px] ml-1">
                                                {medicine.strength}
                                            </small>
                                        </strong>
                                        <span className="block text-muted text-[12px] mt-[3px]">
                                            {quantityLabel(quantity, medicine.form)}
                                            {!validDose && ' · Review the dose quantity in Prescriptions'}
                                            {note && (
                                                <>
                                                    <b className="my-0 mx-1.5 font-normal">·</b>
                                                    {note}
                                                </>
                                            )}
                                        </span>
                                    </span>
                                    <span
                                        className="grid place-items-center shrink-0 w-5.5 h-5.5 ml-auto border-[1.5px] border-line rounded-full dose-check"
                                        title={taken || 'Mark taken'}
                                    >
                                        {taken && <Check size={14} />}
                                    </span>
                                </button>
                            ))}
                        </article>
                    );
                })}
            {!doses.some((row) => filter === 'all' || row.slot === filter) && (
                <Empty
                    action={
                        <button className="text-button" onClick={() => open({ type: 'plan' })}>
                            New prescription <Plus size={14} />
                        </button>
                    }
                >
                    No {filter === 'all' ? '' : filter + ' '}doses scheduled for this date.
                </Empty>
            )}
        </section>
    );
}

export function FollowUpCard() {
    const { state, open } = useTracker();
    const today = dateKey();
    const visit = state.visits
        .filter((v) => !v.done && v.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))[0];
    return (
        <section className="p-4.5 compact-layout:p-[15px] card follow-card">
            <div className="flex items-center justify-between gap-2 card-heading">
                <div className="flex items-center gap-[9px] panel-title">
                    <CalendarClock size={18} />
                    <h2>Next follow-up</h2>
                </div>
                <Link aria-label="View follow-up visits" to="/visits">
                    <ArrowRight size={17} />
                </Link>
            </div>
            {visit ? (
                <>
                    <div className="flex items-center gap-[11px] mt-4.5 mx-0 mb-[15px]">
                        <div className="inline-flex flex-col items-center justify-center shrink-0 w-[45px] h-12.5 text-[#815923] bg-[#fbefd4] border border-[#edddbb] rounded-[9px] date-tile">
                            <span className="text-[9px] font-[750] uppercase tracking-[0.09em]">
                                {formatDate(visit.date, { month: 'short' })}
                            </span>
                            <b>{Number(visit.date.slice(-2))}</b>
                        </div>
                        <div>
                            <strong className="font-display text-[13px] font-[750]">{visit.title}</strong>
                            <p className="text-[11px] text-muted">{visit.doctor}</p>
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted border-t border-t-line pt-3">
                        <span className="flex items-center gap-2 row">
                            <Clock3 size={14} />
                            {visit.date === today
                                ? 'Today'
                                : 'In ' + daysBetween(today, visit.date) + ' days'}
                        </span>
                        <button
                            className="text-button"
                            onClick={() => open({ type: 'visit', entity: visit })}
                        >
                            Details <ArrowRight size={13} />
                        </button>
                    </div>
                </>
            ) : (
                <Empty
                    action={
                        <button className="text-button" onClick={() => open({ type: 'visit' })}>
                            Add a visit <Plus size={14} />
                        </button>
                    }
                >
                    No upcoming visits.
                </Empty>
            )}
        </section>
    );
}

export default function Overview() {
    const { state, date, open } = useTracker();
    const doses = scheduleFor(state, date);
    return (
        <>
            <PageHeading
                title="Daily overview"
                description={formatDate(date, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                })}
            >
                <button className="primary" onClick={() => open({ type: 'plan' })}>
                    <Plus size={17} />
                    New prescription
                </button>
            </PageHeading>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(255px,30%)] items-start gap-5.5 compact-layout:grid-cols-[minmax(0,1fr)_248px] compact-layout:gap-[15px] phone:grid-cols-1">
                <div className="min-w-0">
                    <Progress total={doses.length} taken={doses.filter((d) => d.taken).length} />
                    <Schedule doses={doses} />
                </div>
                <aside className="min-w-0 grid gap-[17px] phone:grid-cols-[repeat(auto-fit,minmax(min(100%,245px),1fr))] phone:items-start">
                    <Calendar key={date.slice(0, 7)} />
                    <FollowUpCard />
                    <Link
                        to="/journal"
                        className="border border-line rounded-[14px] hover:bg-subtle flex items-center py-3.5 px-4 gap-[11px] bg-soft journal-link"
                    >
                        <span className="inline-flex items-center justify-center shrink-0 rounded-[10px] w-9.5 h-9.5 bg-soft text-accent mini-icon">
                            <ListChecks size={20} />
                        </span>
                        <div>
                            <strong className="font-[730] text-[13px]">Daily check-in</strong>
                            <small className="block">Log symptoms and notes</small>
                        </div>
                        <ArrowRight size={16} />
                    </Link>
                </aside>
            </div>
        </>
    );
}
