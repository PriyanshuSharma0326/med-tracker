import DateField from '../components/date-field';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Hospital, Pencil, Pill, Plus, Wallet } from 'lucide-react';
import SummaryBanner from '../components/summary-banner';
import { useTracker } from '../context/tracker-context';
import { dateKey, formatDate, validDate } from '../lib/dates';
import { expenseCategory, money, periodRange, shiftPeriod, spendingReport } from '../lib/expenses';
import { medicineLabel, quantityLabel } from '../lib/tracker';
import { Empty, PageHeading, Stepper } from '../components/ui';
import ExpenseEditor from '../components/expense-editor';

import { Trend, Breakdown } from '../components/expense-charts';
const shortDate = (key) => formatDate(key, { day: 'numeric', month: 'short' });

export default function Expenses() {
    const { state, date, toast } = useTracker();
    const [params, setParams] = useSearchParams();
    const purchase = state.medicines.find((m) => m.id === params.get('purchase'));
    const [period, setPeriod] = useState('Month');
    const [anchor, setAnchor] = useState(() => (purchase ? dateKey() : date));
    const [custom, setCustom] = useState(() => periodRange('Month', date));
    const [editor, setEditor] = useState(null);
    const [exporting, setExporting] = useState(false);
    function closeEditor() {
        setEditor(null);
        if (params.has('purchase'))
            setParams(
                (current) => {
                    const next = new URLSearchParams(current);
                    next.delete('purchase');
                    return next;
                },
                { replace: true },
            );
    }
    const range = period === 'Custom' ? custom : periodRange(period, anchor);
    const valid = validDate(range.start) && validDate(range.end) && range.start <= range.end;
    const report = useMemo(
        () => (valid ? spendingReport(state.expenses, { start: range.start, end: range.end }) : null),
        [state.expenses, valid, range.start, range.end],
    );
    const periodLabel =
        period === 'Week'
            ? shortDate(range.start) + ' – ' + formatDate(range.end)
            : formatDate(
                  anchor,
                  period === 'Month' ? { month: 'long', year: 'numeric' } : { year: 'numeric' },
              );
    function move(direction) {
        const next = shiftPeriod(period, anchor, direction);
        if (validDate(next)) setAnchor(next);
    }
    const medicines = new Map(state.medicines.map((m) => [m.id, m]));
    async function exportLog() {
        setExporting(true);
        try {
            const { downloadExpenseLog } = await import('../lib/spreadsheets');
            await downloadExpenseLog(report, range, medicines);
        } catch {
            toast('Could not download the expense log. Please try again.');
        } finally {
            setExporting(false);
        }
    }
    return (
        <>
            <PageHeading title="Expenses" description="Your medicine purchases and hospital spending.">
                <button className="primary" onClick={() => setEditor({})}>
                    <Plus size={16} />
                    Add expense
                </button>
            </PageHeading>
            <div className="flex items-center justify-between flex-wrap gap-2.5 pb-4.5 expense-filters">
                <div
                    className="flex flex-wrap gap-2 mt-[15px] mx-0 mb-[17px] small-phone:gap-[5px] filters"
                    aria-label="Expense period"
                >
                    {['Week', 'Month', 'Year', 'Custom'].map((p) => (
                        <button
                            key={p}
                            aria-pressed={p === period}
                            onClick={() => {
                                if (p === 'Custom' && period !== 'Custom') setCustom(range);
                                setPeriod(p);
                            }}
                        >
                            {p === 'Custom' ? 'Date range' : p}
                        </button>
                    ))}
                </div>
                {period === 'Custom' ? (
                    <div className="flex items-center justify-between flex-wrap gap-2.5 range-inputs">
                        {['start', 'end'].map((key) => (
                            <label key={key}>
                                {key === 'start' ? 'From' : 'Through'}{' '}
                                <DateField
                                    value={custom[key]}
                                    onChange={(day) => setCustom({ ...custom, [key]: day })}
                                />
                            </label>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center gap-2 row">
                        <DateField
                            aria-label="Expense period date"
                            value={anchor}
                            caption={periodLabel}
                            onChange={setAnchor}
                        />
                        <Stepper
                            label={period.toLowerCase()}
                            previous={() => move(-1)}
                            next={() => move(1)}
                        />
                    </div>
                )}
            </div>
            {report ? (
                <>
                    <div
                        className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4.5 stack-charts:grid-cols-1 stack-charts:gap-[13px]"
                        key={range.start + range.end}
                    >
                        <SummaryBanner
                            icon={Wallet}
                            label="Total spending"
                            title={money(report.total)}
                            image="/expenses-banner.webp"
                        >
                            <p className="text-xs text-white/85">
                                {report.rows.length} {report.rows.length === 1 ? 'expense' : 'expenses'} ·{' '}
                                {period === 'Custom'
                                    ? formatDate(range.start) + ' – ' + formatDate(range.end)
                                    : periodLabel}
                            </p>
                        </SummaryBanner>
                        <Breakdown report={report} />
                        <div className="col-span-full min-w-0">
                            <Trend report={report} />
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-6.5 mx-0 mb-[15px] schedule-heading">
                        <div className="flex items-center gap-[9px] panel-title">
                            <h2>Expense history</h2>
                            <span className="count">{report.rows.length}</span>
                        </div>
                        <button type="button" className="secondary" disabled={exporting} onClick={exportLog}>
                            <Download size={15} />
                            {exporting ? 'Preparing spreadsheet…' : 'Download expense log (.xlsx)'}
                        </button>
                    </div>
                    {report.rows.length ? (
                        <section className="overflow-hidden card">
                            {report.rows.map((expense) => (
                                <button
                                    className="flex items-center gap-3 p-4 w-full text-left hover:bg-subtle stack-charts:gap-2 stack-charts:p-3 expense-row"
                                    key={expense.id}
                                    onClick={() => setEditor({ entity: expense })}
                                >
                                    <span
                                        className={
                                            'inline-flex items-center justify-center shrink-0 rounded-[10px] w-9 h-9 ' +
                                            (expense.kind === 'medicine' ? 'sage' : 'peach')
                                        }
                                    >
                                        {expense.kind === 'medicine' ? (
                                            <Pill size={19} />
                                        ) : (
                                            <Hospital size={19} />
                                        )}
                                    </span>
                                    <span className="grid gap-[3px] min-w-0 wrap-anywhere">
                                        <strong>
                                            {expense.note ||
                                                (expense.kind === 'medicine'
                                                    ? 'Medicine purchase'
                                                    : 'Hospital · ' + expense.subtype)}
                                        </strong>
                                        <small className="text-[12px]">
                                            {formatDate(expense.date)} · {expenseCategory(expense)}
                                        </small>
                                        {expense.items.map((item, i) => (
                                            <small className="text-[12px]" key={i}>
                                                {medicineLabel(medicines.get(item.medicineId))} ·{' '}
                                                {item.packets} ×{' '}
                                                {quantityLabel(
                                                    item.perPacket,
                                                    medicines.get(item.medicineId).form,
                                                )}
                                            </small>
                                        ))}
                                    </span>
                                    <strong className="ml-auto">{money(expense.amount)}</strong>
                                    <Pencil size={14} />
                                </button>
                            ))}
                        </section>
                    ) : (
                        <Empty>No expenses recorded for this period.</Empty>
                    )}
                </>
            ) : (
                <p className="text-[#aa3535]" role="alert">
                    Select a start date and an end date on or after it.
                </p>
            )}
            {(editor || purchase) && (
                <ExpenseEditor
                    entity={editor?.entity}
                    medicineId={purchase?.id}
                    date={valid && (anchor < range.start || anchor > range.end) ? range.start : anchor}
                    close={closeEditor}
                />
            )}
        </>
    );
}
