export const toSafeNumber = (value) => {
    if (value === null || value === undefined || value === '') return 0;
    const num = Number(value);
    return Number.isFinite(num) ? num : 0;
};

export const formatCurrency = (val) => {
    const safeVal = toSafeNumber(val);
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(safeVal);
};

export const formatCompactCurrency = (val) => {
    const num = toSafeNumber(val);
    const abs = Math.abs(num);
    const sign = num < 0 ? '-' : '';

    if (abs >= 100000) {
        return `${sign}₹${(abs / 100000).toFixed(2).replace(/\.00$/, '')}L`;
    }
    if (abs >= 1000) {
        return `${sign}₹${(abs / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    }
    return formatCurrency(num);
};

export const computeDashboardMetrics = ({
    entries = [],
    initialBalance = 0,
    selectedYear = 'All',
    salaryFilter = 'Overall',
    currentYear = new Date().getFullYear().toString(),
}) => {
    const safeEntries = Array.isArray(entries) ? entries.filter(Boolean) : [];

    const availableYears = [
        ...new Set(
            safeEntries
                .map((e) => (typeof e.month === 'string' ? e.month.split(' ')[1] : undefined))
                .filter(Boolean)
        ),
    ].sort((a, b) => Number(b) - Number(a));

    const filteredEntries =
        selectedYear === 'All'
            ? safeEntries
            : safeEntries.filter(
                  (e) => typeof e.month === 'string' && e.month.includes(String(selectedYear))
              );

    const yearlySavings = filteredEntries.reduce(
        (acc, curr) => acc + toSafeNumber(curr.savings),
        0
    );

    const currentTotalSavings =
        safeEntries.length > 0 && safeEntries[0].totalSavings !== undefined
            ? toSafeNumber(safeEntries[0].totalSavings)
            : toSafeNumber(initialBalance);

    const currentYearSavings = safeEntries
        .filter((e) => typeof e.month === 'string' && e.month.split(' ')[1] === String(currentYear))
        .reduce((acc, curr) => acc + toSafeNumber(curr.savings), 0);

    const uniqueSalaries = [
        ...new Set(
            safeEntries
                .map((e) => (e.salary === null || e.salary === undefined || e.salary === '' ? NaN : Number(e.salary)))
                .filter((sal) => Number.isFinite(sal))
        ),
    ].sort((a, b) => b - a);

    const isOverall = salaryFilter === 'Overall' || salaryFilter === '' || salaryFilter === null || salaryFilter === undefined;
    const numericSalaryFilter = isOverall ? NaN : Number(salaryFilter);
    const hasValidSalaryFilter = !isOverall && Number.isFinite(numericSalaryFilter);

    const entriesForAvg = isOverall
        ? safeEntries
        : hasValidSalaryFilter
        ? safeEntries.filter((e) => {
              if (e.salary === null || e.salary === undefined || e.salary === '') return false;
              const entrySalary = Number(e.salary);
              return Number.isFinite(entrySalary) && entrySalary === numericSalaryFilter;
          })
        : [];

    const totalSavingsForAvg = entriesForAvg.reduce(
        (acc, curr) => acc + toSafeNumber(curr.savings),
        0
    );
    const totalSalaryForAvg = entriesForAvg.reduce(
        (acc, curr) => acc + toSafeNumber(curr.salary),
        0
    );
    const totalExpensesForAvg = entriesForAvg.reduce(
        (acc, curr) => acc + toSafeNumber(curr.expense),
        0
    );
    const countForAvg = entriesForAvg.length;

    const avgSavings = countForAvg > 0 ? totalSavingsForAvg / countForAvg : 0;
    const avgSalary = countForAvg > 0 ? totalSalaryForAvg / countForAvg : 0;
    const avgSavingsPercent = avgSalary > 0 ? Math.round((avgSavings / avgSalary) * 100) : 0;
    const avgExpense = countForAvg > 0 ? totalExpensesForAvg / countForAvg : 0;

    const monthLabel = countForAvg === 1 ? 'month' : 'months';
    const averagingPeriodLabel = isOverall
        ? `Overall · ${countForAvg} ${monthLabel}`
        : hasValidSalaryFilter
        ? `For ${formatCurrency(numericSalaryFilter)} · ${countForAvg} ${monthLabel}`
        : `Overall · ${countForAvg} ${monthLabel}`;

    return {
        availableYears,
        filteredEntries,
        yearlySavings,
        currentTotalSavings,
        currentYear,
        currentYearSavings,
        uniqueSalaries,
        entriesForAvg,
        countForAvg,
        avgSavings,
        avgSalary,
        avgSavingsPercent,
        avgExpense,
        averagingPeriodLabel,
    };
};
