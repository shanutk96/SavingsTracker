import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import StatCard from './StatCard';
import SavingsTable from './SavingsTable';
import AddEntryModal from './AddEntryModal';
import EditBalanceModal from './EditBalanceModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import Button from '../UI/Button';
import { Plus, Wallet, Receipt, TrendingUp } from 'lucide-react';
import { computeDashboardMetrics, formatCurrency, formatCompactCurrency } from './dashboardUtils';

const Dashboard = () => {
    const { entries, addEntry, updateEntry, deleteEntry, initialBalance, initialBalanceExpression, updateInitialBalance, distributions, updateDistribution } = useData();
    const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
    const [isBalanceModalOpen, setIsBalanceModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [entryToDelete, setEntryToDelete] = useState(null);
    const [editingEntry, setEditingEntry] = useState(null);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [salaryFilter, setSalaryFilter] = useState('Overall');

    const {
        availableYears,
        filteredEntries,
        yearlySavings,
        currentTotalSavings,
        currentYear,
        currentYearSavings,
        uniqueSalaries,
        avgSavings,
        avgSavingsPercent,
        avgExpense,
        averagingPeriodLabel,
    } = computeDashboardMetrics({
        entries,
        initialBalance,
        selectedYear,
        salaryFilter,
    });

    const handleSaveEntry = async (entryData) => {
        // Calculate Savings Delta
        let deltaSavings = 0;
        const newSavings = Number(entryData.savings) || 0;

        if (editingEntry) {
            const oldSavings = Number(editingEntry.savings) || 0;
            deltaSavings = newSavings - oldSavings;
            await updateEntry(editingEntry.id, entryData);
        } else {
            deltaSavings = newSavings;
            await addEntry(entryData);
        }

        // Sync with Salary Account
        const salaryAccount = distributions.find(d => d.isSalaryAccount);
        if (salaryAccount && deltaSavings !== 0) {
            const currentAmount = Number(salaryAccount.amount) || 0;
            await updateDistribution(salaryAccount.id, {
                ...salaryAccount,
                amount: currentAmount + deltaSavings
            });
        }

        setIsEntryModalOpen(false);
    };

    const handleEdit = (entry) => {
        setEditingEntry(entry);
        setIsEntryModalOpen(true);
    };

    const handleDelete = (id) => {
        const entryObj = entries.find(e => e.id === id);
        if (entryObj) {
            setEntryToDelete(entryObj);
            setIsDeleteModalOpen(true);
        }
    };

    const confirmDelete = () => {
        if (entryToDelete) {
            deleteEntry(entryToDelete.id);
            setEntryToDelete(null);
            setIsDeleteModalOpen(false);
        }
    };

    const handleOpenAdd = () => {
        setEditingEntry(null);
        setIsEntryModalOpen(true);
    };

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <div className="flex-responsive" style={{ marginBottom: '2rem' }}>
                <div style={{ marginBottom: '0.5rem' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Overview</h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>Track your financial progress</p>
                </div>
                <div className="header-controls">
                    {/* Salary Filter (Global for Averages) */}
                    <div className="filter-container">
                        <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 500, whiteSpace: 'nowrap' }}>Filter Avg:</span>
                        <select
                            value={salaryFilter}
                            onChange={(e) => setSalaryFilter(e.target.value)}
                            className="select-minimal"
                            style={{
                                cursor: 'pointer',
                                minWidth: '130px'
                            }}
                        >
                            <option value="Overall">Overall</option>
                            {uniqueSalaries.map(sal => (
                                <option key={sal} value={sal}>
                                    For {formatCurrency(sal)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <Button 
                        variant="ghost" 
                        onClick={() => setIsBalanceModalOpen(true)} 
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        title={initialBalanceExpression && initialBalanceExpression !== String(initialBalance) ? `Initial Savings: ${initialBalanceExpression} (= ${formatCurrency(initialBalance)})` : undefined}
                    >
                        <Wallet size={16} style={{ marginRight: '0.5rem' }} />
                        Set Initial Savings
                    </Button>
                </div>
            </div>

            <div className="overview-stats-grid">
                <StatCard
                    title="Total Savings"
                    value={formatCompactCurrency(currentTotalSavings)}
                    hoverValue={formatCurrency(currentTotalSavings)}
                    secondaryText={`${currentYear} savings: ${formatCurrency(currentYearSavings)}`}
                    icon={Wallet}
                    variant="navy"
                />
                <StatCard
                    title="Average Expense"
                    value={formatCompactCurrency(avgExpense)}
                    hoverValue={formatCurrency(avgExpense)}
                    secondaryText={averagingPeriodLabel}
                    icon={Receipt}
                    variant="expense"
                />
                <StatCard
                    title="Average Savings"
                    value={formatCompactCurrency(avgSavings)}
                    hoverValue={formatCurrency(avgSavings)}
                    secondaryText={`${avgSavingsPercent}% savings rate`}
                    icon={TrendingUp}
                    variant="savings"
                />
            </div>

            <div className="card" style={{ marginTop: '2rem' }}>
                <div className="flex-responsive" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-text-main)', margin: 0 }}>Monthly Breakdown</h3>

                    <div className="header-controls">
                        <Button 
                            onClick={handleOpenAdd}
                            className="overview-add-btn"
                        >
                            <Plus size={14} />
                            Add Entry
                        </Button>
                        {selectedYear !== 'All' && (
                            <span className="overview-yearly-badge">
                                Total saved: {formatCurrency(yearlySavings)}
                            </span>
                        )}
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="select-minimal"
                            style={{
                                cursor: 'pointer'
                            }}
                        >
                            <option value="All">All Years</option>
                            {availableYears.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <SavingsTable
                    entries={filteredEntries}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </div>

            <AddEntryModal
                isOpen={isEntryModalOpen}
                onClose={() => setIsEntryModalOpen(false)}
                onSave={handleSaveEntry}
                editingEntry={editingEntry}
                existingEntries={entries}
            />

            <EditBalanceModal
                isOpen={isBalanceModalOpen}
                onClose={() => setIsBalanceModalOpen(false)}
                onSave={updateInitialBalance}
                currentBalance={initialBalance}
                currentExpression={initialBalanceExpression}
            />

            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                itemName={entryToDelete?.month}
                itemType="savings entry"
            />
        </div>
    );
};

export default Dashboard;
