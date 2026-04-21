/**
 * Event Bus - Central communication hub
 * Decouples components and enables event-driven architecture
 */

class EventBus {
    constructor() {
        this.events = new Map();
        this.onceEvents = new Map();
    }

    /**
     * Subscribe to an event
     * @param {string} event - Event name
     * @param {Function} callback - Callback function
     * @returns {Function} Unsubscribe function
     */
    on(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        this.events.get(event).push(callback);
        
        return () => this.off(event, callback);
    }

    /**
     * Subscribe to an event once
     */
    once(event, callback) {
        if (!this.onceEvents.has(event)) {
            this.onceEvents.set(event, []);
        }
        this.onceEvents.get(event).push(callback);
    }

    /**
     * Unsubscribe from an event
     */
    off(event, callback) {
        if (this.events.has(event)) {
            const callbacks = this.events.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) callbacks.splice(index, 1);
        }
    }

    /**
     * Emit an event
     */
    emit(event, data) {
        // Regular subscribers
        if (this.events.has(event)) {
            this.events.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in event handler for ${event}:`, error);
                }
            });
        }

        // Once subscribers
        if (this.onceEvents.has(event)) {
            const callbacks = [...this.onceEvents.get(event)];
            this.onceEvents.delete(event);
            callbacks.forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in once event handler for ${event}:`, error);
                }
            });
        }
    }

    /**
     * Remove all listeners for an event
     */
    removeAllListeners(event) {
        if (event) {
            this.events.delete(event);
            this.onceEvents.delete(event);
        } else {
            this.events.clear();
            this.onceEvents.clear();
        }
    }

    /**
     * Get all event names with subscriber counts
     */
    getStats() {
        const stats = {};
        this.events.forEach((callbacks, event) => {
            stats[event] = callbacks.length;
        });
        this.onceEvents.forEach((callbacks, event) => {
            stats[`${event}(once)`] = callbacks.length;
        });
        return stats;
    }
}

// Singleton instance
const eventBus = new EventBus();

// Event types
const EVENTS = {
    // API events
    API_KEY_SAVED: 'api:key_saved',
    API_STATUS_CHANGED: 'api:status_changed',
    API_REQUEST_START: 'api:request_start',
    API_REQUEST_END: 'api:request_end',
    API_ERROR: 'api:error',
    
    // User events
    USER_PROFILE_UPDATED: 'user:profile_updated',
    USER_PREFERENCES_UPDATED: 'user:preferences_updated',
    
    // Recommendation events
    RECOMMENDATION_START: 'rec:start',
    RECOMMENDATION_SUCCESS: 'rec:success',
    RECOMMENDATION_ERROR: 'rec:error',
    RECOMMENDATION_SAVED: 'rec:saved',
    
    // UI events
    UI_TAB_CHANGED: 'ui:tab_changed',
    UI_LOADING_START: 'ui:loading_start',
    UI_LOADING_END: 'ui:loading_end',
    UI_TOAST_SHOW: 'ui:toast_show',
    UI_TOAST_HIDE: 'ui:toast_hide',
    
    // Storage events
    STORAGE_SAVED: 'storage:saved',
    STORAGE_LOADED: 'storage:loaded',
    STORAGE_CLEARED: 'storage:cleared'
};