import test from 'node:test';
import assert from 'node:assert/strict';
import {
    toSafeNumber,
    formatCurrency,
    formatCompactCurrency,
    computeDashboardMetrics,
} from '../src/components/Dashboard/dashboardUtils.js';

const sampleEntries = [
    { id: '1', month: 'March 2026', salary: 100000, expense: 40000, savings: 60000, totalSavings: 260000 },
    { id: '2', month: 'February 2026', salary: 100000, expense: 50000, savings: 50000, totalSavings: 200000 },
    { id: '3', month: 'January 2026', salary: 80000, expense: 30000, savings: 50000, totalSavings: 150000 },
    { id: '4', month: 'December 2025', salary: 80000, expense: 40000, savings: 40000, totalSavings: 100000 },
];

test('switching salaryFilter from Overall to specific salary options never throws and computes exact averages', () => {
    const overall = computeDashboardMetrics({
        entries: sampleEntries,
        initialBalance: 60000,
        selectedYear: '2026',
        salaryFilter: 'Overall',
        currentYear: '2026',
    });

    assert.equal(overall.countForAvg, 4);
    assert.equal(overall.avgExpense, 40000);
    assert.equal(overall.avgSavings, 50000);
    assert.equal(overall.avgSavingsPercent, 56);
    assert.equal(overall.averagingPeriodLabel, 'Overall · 4 months');
    assert.deepEqual(overall.uniqueSalaries, [100000, 80000]);

    // Regression: switching to a specific salary filter (string from <select>) previously threw ReferenceError
    const filter100k = computeDashboardMetrics({
        entries: sampleEntries,
        initialBalance: 60000,
        selectedYear: '2026',
        salaryFilter: '100000',
        currentYear: '2026',
    });

    assert.equal(filter100k.countForAvg, 2);
    assert.equal(filter100k.avgExpense, 45000);
    assert.equal(filter100k.avgSavings, 55000);
    assert.equal(filter100k.avgSavingsPercent, 55);
    assert.equal(filter100k.averagingPeriodLabel, 'For ₹1,00,000 · 2 months');

    const filter80k = computeDashboardMetrics({
        entries: sampleEntries,
        initialBalance: 60000,
        selectedYear: '2026',
        salaryFilter: '80000',
        currentYear: '2026',
    });

    assert.equal(filter80k.countForAvg, 2);
    assert.equal(filter80k.avgExpense, 35000);
    assert.equal(filter80k.avgSavings, 45000);
    assert.equal(filter80k.avgSavingsPercent, 56);
    assert.equal(filter80k.averagingPeriodLabel, 'For ₹80,000 · 2 months');

    // Switch back to Overall
    const backToOverall = computeDashboardMetrics({
        entries: sampleEntries,
        initialBalance: 60000,
        selectedYear: 'All',
        salaryFilter: 'Overall',
        currentYear: '2026',
    });
    assert.equal(backToOverall.countForAvg, 4);
    assert.equal(backToOverall.yearlySavings, 200000);
});

test('handles empty, null, and undefined datasets gracefully without NaN or crashes', () => {
    for (const badEntries of [[], null, undefined]) {
        const result = computeDashboardMetrics({
            entries: badEntries,
            initialBalance: undefined,
            selectedYear: '2026',
            salaryFilter: 'Overall',
            currentYear: '2026',
        });

        assert.equal(result.countForAvg, 0);
        assert.equal(result.avgExpense, 0);
        assert.equal(result.avgSavings, 0);
        assert.equal(result.avgSavingsPercent, 0);
        assert.equal(result.currentTotalSavings, 0);
        assert.equal(result.currentYearSavings, 0);
        assert.deepEqual(result.uniqueSalaries, []);
        assert.equal(result.averagingPeriodLabel, 'Overall · 0 months');
    }
});

test('handles division by zero, NaN, null, and malformed entry fields safely', () => {
    const malformedEntries = [
        null,
        { id: 'a', month: undefined, salary: 0, expense: 0, savings: 0, totalSavings: undefined },
        { id: 'b', month: 'January 2026', salary: 'bad', expense: null, savings: NaN, totalSavings: 'oops' },
        { id: 'c', month: 'February 2026', salary: 0, expense: 1000, savings: -1000, totalSavings: 0 },
    ];

    const overall = computeDashboardMetrics({
        entries: malformedEntries,
        initialBalance: 5000,
        selectedYear: '2026',
        salaryFilter: 'Overall',
        currentYear: '2026',
    });

    assert.equal(Number.isFinite(overall.avgExpense), true);
    assert.equal(Number.isFinite(overall.avgSavings), true);
    assert.equal(Number.isFinite(overall.avgSavingsPercent), true);
    assert.equal(overall.avgSavingsPercent, 0);
    assert.deepEqual(overall.uniqueSalaries, [0]);

    const zeroSalaryFilter = computeDashboardMetrics({
        entries: malformedEntries,
        initialBalance: 5000,
        selectedYear: '2026',
        salaryFilter: '0',
        currentYear: '2026',
    });
    assert.equal(zeroSalaryFilter.countForAvg, 2);
    assert.equal(zeroSalaryFilter.avgSavingsPercent, 0);
    assert.equal(zeroSalaryFilter.averagingPeriodLabel, 'For ₹0 · 2 months');

    const staleFilter = computeDashboardMetrics({
        entries: malformedEntries,
        initialBalance: 5000,
        selectedYear: '2026',
        salaryFilter: '999999',
        currentYear: '2026',
    });
    assert.equal(staleFilter.countForAvg, 0);
    assert.equal(staleFilter.averagingPeriodLabel, 'For ₹9,99,999 · 0 months');
});

test('formatting helpers handle Indian currency, negatives, and invalid inputs safely', () => {
    assert.equal(toSafeNumber(undefined), 0);
    assert.equal(toSafeNumber('abc'), 0);
    assert.equal(toSafeNumber('50000'), 50000);

    assert.equal(formatCurrency(100000), '₹1,00,000');
    assert.equal(formatCurrency(NaN), '₹0');
    assert.equal(formatCurrency(null), '₹0');

    assert.equal(formatCompactCurrency(250000), '₹2.50L');
    assert.equal(formatCompactCurrency(45500), '₹45.5K');
    assert.equal(formatCompactCurrency(-1500), '-₹1.5K');
    assert.equal(formatCompactCurrency(undefined), '₹0');
});
