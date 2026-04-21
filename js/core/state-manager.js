/**
 * Central State Manager
 * Single source of truth for application state
 */

class StateManager {
    constructor() {
        this.state = {
            user: {
                profile: {
                    educationLevel: '',
                    professionalField: '',
                    experience: 0,
                    interests: [],
                    goals: '',
                    context: ''
                },
                preferences: {
                    timePerWeek: 10,
                    budget: 'free',
                    language: 'any',
                    formats: [],
                    preferredDuration: 'medium'
                }
            },
            api: {
                key: null,
                status: 'offline',
                lastChecked: null
            },
            recommendations: {
                current: null,
                history: []
            },
            ui: {
                activeTab: 'profile',
                isLoading: false,
                theme: 'dark'
            }
        };
        
        this.listeners = new Map();
        this.loadPersistedState();
    }
    
    /**
     * Load saved state from localStorage
     */
    loadPersistedState() {
        const saved = localStorage.getItem('eduai_state');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.state = this.deepMerge(this.state, parsed);
            } catch (e) {
                console.error('Failed to load saved state:', e);
            }
        }
    }
    
    /**
     * Save state to localStorage
     */
    persistState() {
        const toSave = {
            user: this.state.user,
            api: { key: this.state.api.key },
            recommendations: { history: this.state.recommendations.history }
        };
        localStorage.setItem('eduai_state', JSON.stringify(toSave));
    }
    
    /**
     * Get entire state or specific path
     */
    get(path) {
        if (!path) return this.state;
        return path.split('.').reduce((obj, key) => obj?.[key], this.state);
    }
    
    /**
     * Update state
     */
    set(path, value, silent = false) {
        const keys = path.split('.');
        let current = this.state;
        
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) current[keys[i]] = {};
            current = current[keys[i]];
        }
        
        const oldValue = current[keys[keys.length - 1]];
        current[keys[keys.length - 1]] = value;
        
        if (!silent && oldValue !== value) {
            this.notifyListeners(path, value, oldValue);
        }
        
        if (path.startsWith('user') || path === 'recommendations.history') {
            this.persistState();
        }
    }
    
    /**
     * Subscribe to state changes
     */
    subscribe(path, callback) {
        if (!this.listeners.has(path)) {
            this.listeners.set(path, []);
        }
        this.listeners.get(path).push(callback);
        
        // Return unsubscribe function
        return () => {
            const callbacks = this.listeners.get(path);
            const index = callbacks.indexOf(callback);
            if (index > -1) callbacks.splice(index, 1);
        };
    }
    
    /**
     * Notify listeners of state change
     */
    notifyListeners(path, newValue, oldValue) {
        this.listeners.forEach((callbacks, subscribedPath) => {
            if (path === subscribedPath || path.startsWith(subscribedPath)) {
                callbacks.forEach(cb => cb(newValue, oldValue, path));
            }
        });
    }
    
    /**
     * Deep merge two objects
     */
    deepMerge(target, source) {
        const output = { ...target };
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                output[key] = this.deepMerge(target[key] || {}, source[key]);
            } else {
                output[key] = source[key];
            }
        }
        return output;
    }
    
    /**
     * Reset state to defaults
     */
    reset() {
        const defaultState = {
            user: {
                profile: {
                    educationLevel: '',
                    professionalField: '',
                    experience: 0,
                    interests: [],
                    goals: '',
                    context: ''
                },
                preferences: {
                    timePerWeek: 10,
                    budget: 'free',
                    language: 'any',
                    formats: [],
                    preferredDuration: 'medium'
                }
            },
            recommendations: {
                current: null,
                history: this.state.recommendations.history
            }
        };
        
        this.state = { ...this.state, ...defaultState };
        this.persistState();
        this.notifyListeners('state.reset', this.state, null);
    }
}

// Singleton instance
const stateManager = new StateManager();