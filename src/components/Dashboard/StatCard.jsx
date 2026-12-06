import React, { useState } from 'react';

const VARIANT_STYLES = {
    navy: {
        cardClass: 'overview-stat-card overview-stat-card--navy',
        labelColor: '#CBD5E1',
        valueColor: '#FFFFFF',
        secondaryColor: '#86EFAC',
        iconColor: '#E2E8F0',
        iconBg: 'rgba(255, 255, 255, 0.1)',
    },
    expense: {
        cardClass: 'overview-stat-card overview-stat-card--default',
        labelColor: 'var(--color-text-muted)',
        valueColor: 'var(--color-text-main)',
        secondaryColor: 'var(--color-text-muted)',
        iconColor: 'var(--color-danger)',
        iconBg: 'var(--color-danger-bg)',
    },
    savings: {
        cardClass: 'overview-stat-card overview-stat-card--default',
        labelColor: 'var(--color-text-muted)',
        valueColor: 'var(--color-text-main)',
        secondaryColor: 'var(--color-success)',
        iconColor: 'var(--color-success)',
        iconBg: 'var(--color-success-bg)',
    },
    default: {
        cardClass: 'overview-stat-card overview-stat-card--default',
        labelColor: 'var(--color-text-muted)',
        valueColor: 'var(--color-text-main)',
        secondaryColor: 'var(--color-text-muted)',
        iconColor: 'var(--color-text-muted)',
        iconBg: 'var(--color-bg-subtle)',
    },
};

const StatCard = ({ title, value, hoverValue, secondaryText, icon: Icon, variant = 'default' }) => {
    const [isHovered, setIsHovered] = useState(false);
    const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.default;
    const displayValue = isHovered && hoverValue ? hoverValue : value;

    return (
        <div
            className={styles.cardClass}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            title={typeof hoverValue === 'string' ? hoverValue : undefined}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <span style={{
                    color: styles.labelColor,
                    fontSize: '13px',
                    fontWeight: 500,
                    lineHeight: 1.3,
                }}>
                    {title}
                </span>
                {Icon && (
                    <span
                        aria-hidden="true"
                        style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '7px',
                            backgroundColor: styles.iconBg,
                            color: styles.iconColor,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}
                    >
                        <Icon size={15} strokeWidth={2} />
                    </span>
                )}
            </div>

            <div style={{
                color: styles.valueColor,
                fontSize: '26px',
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
            }}>
                {displayValue}
            </div>

            {secondaryText && (
                <div style={{
                    color: styles.secondaryColor,
                    fontSize: '12px',
                    fontWeight: 500,
                    lineHeight: 1.3,
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                }}>
                    {secondaryText}
                </div>
            )}
        </div>
    );
};

export default StatCard;
