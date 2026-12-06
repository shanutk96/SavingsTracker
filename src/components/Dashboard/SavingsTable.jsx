import React from 'react';
import { SquarePen, Trash2, MoreVertical } from 'lucide-react';
import RowActionsMenu from '../UI/RowActionsMenu';
import { toSafeNumber } from './dashboardUtils';

const SavingsTable = ({ entries, onEdit, onDelete }) => {
    const formatAmount = (val) => {
        return new Intl.NumberFormat('en-IN').format(toSafeNumber(val));
    };

    return (
        <>
            {/* Desktop Table View */}
            <div
                className="desktop-only"
                style={{
                    overflow: 'visible',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-bg-surface)',
                }}
            >
                <table
                    style={{
                        width: '100%',
                        tableLayout: 'fixed',
                        borderCollapse: 'separate',
                        borderSpacing: 0,
                        whiteSpace: 'nowrap',
                    }}
                >
                    <colgroup>
                        <col />
                        <col style={{ width: '19%' }} />
                        <col style={{ width: '19%' }} />
                        <col style={{ width: '19%' }} />
                        <col style={{ width: '15%' }} />
                        <col style={{ width: '52px' }} />
                    </colgroup>
                    <thead>
                        <tr style={{ background: 'var(--color-bg-subtle)' }}>
                            <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderTopLeftRadius: 'var(--radius-lg)' }}>Month</th>
                            <th style={{ textAlign: 'right', padding: '0.6rem 0.75rem' }}>Salary</th>
                            <th style={{ textAlign: 'right', padding: '0.6rem 0.75rem' }}>Expense</th>
                            <th style={{ textAlign: 'right', padding: '0.6rem 0.75rem' }}>Savings</th>
                            <th style={{ textAlign: 'right', padding: '0.6rem 0.75rem' }}>Savings %</th>
                            <th
                                style={{
                                    textAlign: 'center',
                                    padding: '0.6rem 0.5rem',
                                    width: '52px',
                                    borderTopRightRadius: 'var(--radius-lg)',
                                }}
                                aria-label="Actions"
                                title="Actions"
                            >
                                <MoreVertical size={14} aria-hidden="true" style={{ opacity: 0.7, verticalAlign: 'middle' }} />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="6"
                                    style={{
                                        textAlign: 'center',
                                        padding: '2.5rem 1rem',
                                        color: 'var(--color-text-muted)',
                                        borderBottom: 'none',
                                    }}
                                >
                                    No entries found. Add your first savings record!
                                </td>
                            </tr>
                        ) : (
                            entries.map((entry, index) => {
                                const salaryVal = toSafeNumber(entry.salary);
                                const expenseVal = toSafeNumber(entry.expense);
                                const savingsVal = toSafeNumber(entry.savings);
                                const percentage = salaryVal > 0 ? (savingsVal / salaryVal) * 100 : 0;
                                const savingsColor = savingsVal >= 0 ? 'var(--color-success)' : 'var(--color-danger)';
                                const isLast = index === entries.length - 1;
                                const cellBorder = isLast ? 'none' : '1px solid var(--color-border-subtle)';

                                return (
                                    <tr key={entry.id} className="savings-row" style={{ background: 'var(--color-bg-surface)', transition: 'background-color 0.15s ease' }}>
                                        <td
                                            style={{
                                                textAlign: 'left',
                                                padding: '0.6rem 0.75rem',
                                                fontWeight: 500,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                borderBottom: cellBorder,
                                                borderBottomLeftRadius: isLast ? 'var(--radius-lg)' : 0,
                                            }}
                                        >
                                            {entry.month}
                                        </td>
                                        <td style={{ textAlign: 'right', padding: '0.6rem 0.75rem', fontWeight: 600, color: 'var(--color-text-main)', fontVariantNumeric: 'tabular-nums', borderBottom: cellBorder }}>
                                            {formatAmount(salaryVal)}
                                        </td>
                                        <td style={{ textAlign: 'right', padding: '0.6rem 0.75rem', fontWeight: 600, color: 'var(--color-danger)', fontVariantNumeric: 'tabular-nums', borderBottom: cellBorder }}>
                                            {formatAmount(expenseVal)}
                                        </td>
                                        <td style={{ textAlign: 'right', padding: '0.6rem 0.75rem', fontWeight: 600, color: savingsColor, fontVariantNumeric: 'tabular-nums', borderBottom: cellBorder }}>
                                            {formatAmount(savingsVal)}
                                        </td>
                                        <td style={{ textAlign: 'right', padding: '0.6rem 0.75rem', fontWeight: 600, color: savingsColor, fontVariantNumeric: 'tabular-nums', borderBottom: cellBorder }}>
                                            {percentage.toFixed(1)}%
                                        </td>
                                        <td
                                            style={{
                                                textAlign: 'center',
                                                padding: '0.35rem 0.5rem',
                                                width: '52px',
                                                borderBottom: cellBorder,
                                                borderBottomRightRadius: isLast ? 'var(--radius-lg)' : 0,
                                            }}
                                        >
                                            <RowActionsMenu
                                                onEdit={() => onEdit(entry)}
                                                onDelete={() => onDelete(entry.id)}
                                                openUpward={entries.length > 2 && index >= entries.length - 2}
                                                itemLabel={entry.month}
                                            />
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card List View */}
            <div className="mobile-only">
                {entries.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--color-text-muted)', background: 'var(--color-bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                        No entries found. Add your first savings record!
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {entries.map((entry) => {
                            const salaryVal = toSafeNumber(entry.salary);
                            const expenseVal = toSafeNumber(entry.expense);
                            const savingsVal = toSafeNumber(entry.savings);
                            const percentage = salaryVal > 0 ? (savingsVal / salaryVal) * 100 : 0;
                            const savingsColor = savingsVal >= 0 ? 'var(--color-success)' : 'var(--color-danger)';
                            return (
                                <div 
                                    key={entry.id} 
                                    style={{
                                        background: 'var(--color-bg-surface)',
                                        padding: '1rem',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: 'var(--radius-lg)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '0.75rem',
                                        boxShadow: 'var(--shadow-sm)'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--color-text-main)' }}>{entry.month}</span>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => onEdit(entry)}
                                                style={{
                                                    background: 'var(--color-primary-light)',
                                                    border: 'none',
                                                    color: 'var(--color-primary)',
                                                    width: '44px',
                                                    height: '44px',
                                                    borderRadius: 'var(--radius-sm)',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    cursor: 'pointer'
                                                }}
                                                title="Edit"
                                            >
                                                <SquarePen size={18} />
                                            </button>
                                            <button
                                                onClick={() => onDelete(entry.id)}
                                                style={{
                                                    background: 'var(--color-danger-bg)',
                                                    border: 'none',
                                                    color: 'var(--color-danger)',
                                                    width: '44px',
                                                    height: '44px',
                                                    borderRadius: 'var(--radius-sm)',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    cursor: 'pointer'
                                                }}
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: '1fr 1fr',
                                        gap: '0.75rem',
                                        background: 'var(--color-bg-subtle)',
                                        padding: '0.75rem',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--color-border)'
                                    }}>
                                        <div>
                                            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 500, marginBottom: '2px', textTransform: 'uppercase' }}>Salary</span>
                                            <span style={{ fontWeight: 600, color: 'var(--color-text-main)', fontSize: '0.9rem', fontVariantNumeric: 'tabular-nums' }}>
                                                {formatAmount(salaryVal)}
                                            </span>
                                        </div>
                                        <div>
                                            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 500, marginBottom: '2px', textTransform: 'uppercase' }}>Expense</span>
                                            <span style={{ fontWeight: 600, color: 'var(--color-danger)', fontSize: '0.9rem', fontVariantNumeric: 'tabular-nums' }}>
                                                {formatAmount(expenseVal)}
                                            </span>
                                        </div>
                                        <div>
                                            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 500, marginBottom: '2px', textTransform: 'uppercase' }}>Savings</span>
                                            <span style={{ fontWeight: 600, color: savingsColor, fontSize: '0.9rem', fontVariantNumeric: 'tabular-nums' }}>
                                                {formatAmount(savingsVal)}
                                            </span>
                                        </div>
                                        <div>
                                            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 500, marginBottom: '2px', textTransform: 'uppercase' }}>Savings %</span>
                                            <span style={{ fontWeight: 700, color: savingsColor, fontSize: '0.9rem', fontVariantNumeric: 'tabular-nums' }}>
                                                {percentage.toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
};

export default SavingsTable;
