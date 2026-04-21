/**
 * Notifications System - Toast and alert management
 */

class Notifications {
    constructor() {
        this.container = null;
        this.toasts = new Map();
        this.defaultDuration = 4000;
        
        this.init();
    }

    /**
     * Initialize notification container
     */
    init() {
        this.container = document.getElementById('toastContainer');
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        }
        
        // Subscribe to toast events
        eventBus.on(EVENTS.UI_TOAST_SHOW, (data) => {
            this.show(data.message, data.type || 'info', data.duration);
        });
    }

    /**
     * Show a toast notification
     */
    show(message, type = 'info', duration = this.defaultDuration) {
        const id = Date.now().toString();
        const toast = this.createToastElement(message, type, id);
        
        this.container.appendChild(toast);
        this.toasts.set(id, toast);
        
        // Animate in
        requestAnimationFrame(() => {
            toast.classList.add('visible');
        });
        
        // Auto remove
        setTimeout(() => {
            this.hide(id);
        }, duration);
        
        return id;
    }

    /**
     * Create toast element
     */
    createToastElement(message, type, id) {
        const icons = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };
        
        const div = document.createElement('div');
        div.className = `toast ${type}`;
        div.setAttribute('data-id', id);
        
        div.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${this.escapeHtml(message)}</span>
            <button class="toast-close">×</button>
        `;
        
        // Add close button handler
        const closeBtn = div.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => this.hide(id));
        
        return div;
    }

    /**
     * Hide a toast
     */
    hide(id) {
        const toast = this.toasts.get(id);
        if (!toast) return;
        
        toast.classList.remove('visible');
        toast.classList.add('hiding');
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
            this.toasts.delete(id);
            eventBus.emit(EVENTS.UI_TOAST_HIDE, { id });
        }, 300);
    }

    /**
     * Clear all toasts
     */
    clearAll() {
        this.toasts.forEach((_, id) => this.hide(id));
    }

    /**
     * Escape HTML
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

const notifications = new Notifications();