import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const ASSET_COLORS = [
    '#6366F1', // Soft Indigo
    '#0D9488', // Muted Teal
    '#D97706', // Warm Amber
    '#3B82F6', // Calm Blue
    '#E05D6F', // Muted Rose
    '#10B981', // Sage Emerald
    '#8B5CF6', // Soft Violet
    '#0284C7', // Ocean Blue
];

const OTHERS_COLOR = '#64748B';

const hashString = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i += 1) {
        hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return hash;
};

const buildColorMap = (assets) => {
    const colorMap = new Map();
    const usedColors = new Set();

    const sortedNames = [...assets]
        .map((asset) => asset.name || '')
        .sort((a, b) => a.localeCompare(b));

    sortedNames.forEach((name) => {
        if (colorMap.has(name)) return;
        const startIdx = hashString(name.toLowerCase()) % ASSET_COLORS.length;
        let chosen = ASSET_COLORS[startIdx];

        for (let offset = 0; offset < ASSET_COLORS.length; offset += 1) {
            const candidate = ASSET_COLORS[(startIdx + offset) % ASSET_COLORS.length];
            if (!usedColors.has(candidate)) {
                chosen = candidate;
                break;
            }
        }

        usedColors.add(chosen);
        colorMap.set(name, chosen);
    });

    return colorMap;
};

const AllocationTooltip = ({ active, payload, formatCurrency }) => {
    if (!active || !payload || payload.length === 0) return null;
    const item = payload[0]?.payload;
    if (!item) return null;

    return (
        <div
            style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                boxShadow: 'var(--shadow-md)',
                padding: '8px 10px',
                minWidth: '150px',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span
                    aria-hidden="true"
                    style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: item.color,
                        flexShrink: 0,
                    }}
                />
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-main)' }}>
                    {item.name}
                    {item.count ? ` (${item.count})` : ''}
                </span>
            </div>
            <div
                style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: '12px',
                    fontSize: '0.8rem',
                    fontVariantNumeric: 'tabular-nums',
                }}
            >
                <span style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>
                    {formatCurrency(item.value)}
                </span>
                <span style={{ fontWeight: 600, color: 'var(--color-text-muted)' }}>
                    {item.percentage.toFixed(1)}%
                </span>
            </div>
        </div>
    );
};

const PortfolioAllocationChart = ({ distributions, formatCurrency }) => {
    const { chartData, totalAllocated } = useMemo(() => {
        const positiveAssets = distributions
            .map((item) => ({
                id: item.id || item.name,
                name: item.name,
                value: Number(item.amount) || 0,
            }))
            .filter((item) => item.value > 0);

        const total = positiveAssets.reduce((sum, item) => sum + item.value, 0);
        if (total <= 0) {
            return { chartData: [], totalAllocated: 0 };
        }

        const colorMap = buildColorMap(positiveAssets);
        const sorted = [...positiveAssets].sort((a, b) => {
            if (b.value !== a.value) return b.value - a.value;
            return a.name.localeCompare(b.name);
        });

        const topFive = sorted.slice(0, 5).map((item) => ({
            ...item,
            percentage: (item.value / total) * 100,
            color: colorMap.get(item.name) || ASSET_COLORS[0],
        }));

        const remaining = sorted.slice(5);
        if (remaining.length > 0) {
            const othersValue = remaining.reduce((sum, item) => sum + item.value, 0);
            if (othersValue > 0) {
                topFive.push({
                    id: '__others__',
                    name: 'Others',
                    value: othersValue,
                    percentage: (othersValue / total) * 100,
                    color: OTHERS_COLOR,
                    count: remaining.length,
                });
            }
        }

        return { chartData: topFive, totalAllocated: total };
    }, [distributions]);

    const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    return (
        <div className="card" style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-main)', margin: 0 }}>
                    Portfolio Allocation
                </h3>
            </div>

            {chartData.length === 0 ? (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1.5rem 0.75rem',
                        textAlign: 'center',
                        gap: '0.85rem',
                    }}
                >
                    <div
                        style={{
                            width: '150px',
                            height: '150px',
                            borderRadius: '50%',
                            border: '14px solid var(--color-bg-subtle)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.5rem',
                        }}
                    >
                        <span
                            style={{
                                fontSize: '0.68rem',
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: '0.04em',
                                color: 'var(--color-text-muted)',
                            }}
                        >
                            Total
                        </span>
                        <span
                            style={{
                                fontSize: '0.95rem',
                                fontWeight: 700,
                                color: 'var(--color-text-main)',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            {formatCurrency(0)}
                        </span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: 0 }}>
                        {distributions.length === 0
                            ? 'Add assets to visualize portfolio allocation.'
                            : 'Add positive asset values to view allocation.'}
                    </p>
                </div>
            ) : (
                <>
                    <div style={{ height: '224px', width: '100%', position: 'relative' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={66}
                                    outerRadius={102}
                                    paddingAngle={chartData.length > 1 ? 2 : 0}
                                    cornerRadius={3}
                                    dataKey="value"
                                    nameKey="name"
                                    stroke="none"
                                    isAnimationActive={!prefersReducedMotion}
                                    animationDuration={450}
                                    animationEasing="ease-out"
                                >
                                    {chartData.map((entry) => (
                                        <Cell key={entry.id} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    content={<AllocationTooltip formatCurrency={formatCurrency} />}
                                    wrapperStyle={{ zIndex: 20, outline: 'none' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>

                        {/* Center Total Value */}
                        <div
                            style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                textAlign: 'center',
                                pointerEvents: 'none',
                                maxWidth: '118px',
                                width: '100%',
                                padding: '0 4px',
                            }}
                        >
                            <div
                                style={{
                                    fontSize: '0.68rem',
                                    fontWeight: 600,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.04em',
                                    color: 'var(--color-text-muted)',
                                    marginBottom: '2px',
                                }}
                            >
                                Total
                            </div>
                            <div
                                style={{
                                    fontSize: '0.95rem',
                                    fontWeight: 700,
                                    color: 'var(--color-text-main)',
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                }}
                                title={formatCurrency(totalAllocated)}
                            >
                                {formatCurrency(totalAllocated)}
                            </div>
                        </div>
                    </div>

                    {/* Compact Legend */}
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.45rem',
                            marginTop: '0.5rem',
                            paddingTop: '0.75rem',
                            borderTop: '1px solid var(--color-border-subtle)',
                        }}
                    >
                        {chartData.map((item) => (
                            <div
                                key={item.id}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '0.75rem',
                                    fontSize: '0.8rem',
                                    lineHeight: 1.3,
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        minWidth: 0,
                                        flex: 1,
                                    }}
                                >
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            width: '8px',
                                            height: '8px',
                                            borderRadius: '50%',
                                            backgroundColor: item.color,
                                            flexShrink: 0,
                                        }}
                                    />
                                    <span
                                        style={{
                                            color: 'var(--color-text-main)',
                                            fontWeight: 500,
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}
                                        title={item.name}
                                    >
                                        {item.name}
                                        {item.count ? (
                                            <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>
                                                {' '}({item.count})
                                            </span>
                                        ) : null}
                                    </span>
                                </div>
                                <span
                                    style={{
                                        color: 'var(--color-text-muted)',
                                        fontWeight: 600,
                                        fontVariantNumeric: 'tabular-nums',
                                        flexShrink: 0,
                                    }}
                                >
                                    {item.percentage.toFixed(1)}%
                                </span>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default PortfolioAllocationChart;
