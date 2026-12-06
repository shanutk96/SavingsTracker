import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, SquarePen, Trash2, ChevronRight } from 'lucide-react';

const RowActionsMenu = ({
    onEdit,
    onDelete,
    openUpward = false,
    itemLabel = 'row',
    triggerSize = 28,
    iconSize = 16,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const triggerRef = useRef(null);
    const editRef = useRef(null);
    const deleteRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleOutsideClick = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    const handleTriggerKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setIsOpen(true);
            requestAnimationFrame(() => {
                if (event.key === 'ArrowUp') {
                    deleteRef.current?.focus();
                } else {
                    editRef.current?.focus();
                }
            });
        }
    };

    const handleMenuKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (document.activeElement === editRef.current) {
                deleteRef.current?.focus();
            } else {
                editRef.current?.focus();
            }
        } else if (event.key === 'Home') {
            event.preventDefault();
            editRef.current?.focus();
        } else if (event.key === 'End') {
            event.preventDefault();
            deleteRef.current?.focus();
        } else if (event.key === 'Tab') {
            setIsOpen(false);
        }
    };

    return (
        <div
            ref={containerRef}
            style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <button
                ref={triggerRef}
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen((prev) => !prev);
                }}
                onKeyDown={handleTriggerKeyDown}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-label={`Actions for ${itemLabel}`}
                title="Actions"
                className="row-actions-trigger"
                style={{
                    width: `${triggerSize}px`,
                    height: `${triggerSize}px`,
                }}
            >
                <MoreVertical size={iconSize} />
            </button>

            {isOpen && (
                <div
                    role="menu"
                    aria-label={`Actions for ${itemLabel}`}
                    className="row-actions-menu"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={handleMenuKeyDown}
                    style={
                        openUpward
                            ? { bottom: 'calc(100% + 4px)' }
                            : { top: 'calc(100% + 4px)' }
                    }
                >
                    <button
                        ref={editRef}
                        type="button"
                        role="menuitem"
                        className="row-actions-item row-actions-item--edit"
                        onClick={() => {
                            setIsOpen(false);
                            onEdit();
                        }}
                    >
                        <span className="row-actions-item-main">
                            <SquarePen size={14} strokeWidth={2} className="row-actions-item-icon" aria-hidden="true" />
                            <span>Edit</span>
                        </span>
                        <ChevronRight size={13} strokeWidth={2} className="row-actions-item-chevron" aria-hidden="true" />
                    </button>

                    <button
                        ref={deleteRef}
                        type="button"
                        role="menuitem"
                        className="row-actions-item row-actions-item--delete"
                        onClick={() => {
                            setIsOpen(false);
                            onDelete();
                        }}
                    >
                        <span className="row-actions-item-main">
                            <Trash2 size={14} strokeWidth={2} className="row-actions-item-icon" aria-hidden="true" />
                            <span>Delete</span>
                        </span>
                        <ChevronRight size={13} strokeWidth={2} className="row-actions-item-chevron" aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default RowActionsMenu;
