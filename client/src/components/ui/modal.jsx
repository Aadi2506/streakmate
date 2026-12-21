import React, { useEffect, useRef, useId } from 'react';
import { X } from 'lucide-react';
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
export function Modal({ isOpen, onClose, title, description, children, maxWidth = 'md', showCloseButton = true, }) {
    const modalRef = useRef(null);
    const previouslyFocusedRef = useRef(null);
    const titleId = useId();
    const descId = useId();
    useEffect(() => {
        if (!isOpen)
            return;
        // Save previous active element to restore focus on close
        previouslyFocusedRef.current = document.activeElement;
        // Lock body scroll
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        // Focus first focusable element inside modal
        const focusTimer = setTimeout(() => {
            if (modalRef.current) {
                const focusables = modalRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
                if (focusables.length > 0) {
                    focusables[0].focus();
                }
                else {
                    modalRef.current.focus();
                }
            }
        }, 50);
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
                return;
            }
            // Trap focus inside modal
            if (e.key === 'Tab' && modalRef.current) {
                const focusables = modalRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
                if (focusables.length === 0) {
                    e.preventDefault();
                    return;
                }
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey) {
                    if (document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    }
                }
                else {
                    if (document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            clearTimeout(focusTimer);
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = originalOverflow;
            // Restore focus to opener
            if (previouslyFocusedRef.current && typeof previouslyFocusedRef.current.focus === 'function') {
                previouslyFocusedRef.current.focus();
            }
        };
    }, [isOpen, onClose]);
    if (!isOpen)
        return null;
    const maxWidths = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        '2xl': 'max-w-2xl',
    };
    return (<div role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined} aria-describedby={description ? descId : undefined} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-fadeIn" onClick={(e) => {
            if (e.target === e.currentTarget)
                onClose();
        }}>
      <div ref={modalRef} tabIndex={-1} className={`w-full ${maxWidths[maxWidth]} bg-card border border-card-border rounded-3xl p-6 sm:p-8 shadow-2xl relative text-left overflow-hidden max-h-[90vh] overflow-y-auto focus-visible:outline-none`}>
        {showCloseButton && (<button type="button" onClick={onClose} aria-label="Close dialog" className="absolute top-5 right-5 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/60 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <X className="w-4 h-4"/>
          </button>)}

        {(title || description) && (<div className="mb-5 pr-8 space-y-1">
            {title && (<h2 id={titleId} className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                {title}
              </h2>)}
            {description && (<p id={descId} className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {description}
              </p>)}
          </div>)}

        {children}
      </div>
    </div>);
}
