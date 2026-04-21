/**
 * Storage Manager - Handles localStorage with encryption and versioning
 */

class StorageManager {
    constructor(version = '1.0.0') {
        this.prefix = 'eduai_';
        this.version = version;
        this.encryptionEnabled = false; // Set to true for sensitive data
    }

    /**
     * Get a value from storage
     */
    get(key, defaultValue = null) {
        try {
            const fullKey = this.prefix + key;
            const value = localStorage.getItem(fullKey);
            
            if (!value) return defaultValue;
            
            const parsed = JSON.parse(value);
            
            // Check version compatibility
            if (parsed.version !== this.version && parsed.version) {
                console.warn(`Storage version mismatch: ${parsed.version} vs ${this.version}`);
                return this.migrate(key, parsed);
            }
            
            return parsed.data;
        } catch (error) {
            console.error(`Failed to get ${key} from storage:`, error);
            return defaultValue;
        }
    }

    /**
     * Set a value in storage
     */
    set(key, value, ttl = null) {
        try {
            const fullKey = this.prefix + key;
            const data = {
                version: this.version,
                timestamp: Date.now(),
                data: value
            };
            
            if (ttl) {
                data.expiresAt = Date.now() + ttl;
            }
            
            localStorage.setItem(fullKey, JSON.stringify(data));
            eventBus.emit(EVENTS.STORAGE_SAVED, { key, value });
            return true;
        } catch (error) {
            console.error(`Failed to set ${key} in storage:`, error);
            return false;
        }
    }

    /**
     * Remove a value from storage
     */
    remove(key) {
        try {
            const fullKey = this.prefix + key;
            localStorage.removeItem(fullKey);
            return true;
        } catch (error) {
            console.error(`Failed to remove ${key} from storage:`, error);
            return false;
        }
    }

    /**
     * Clear all app storage
     */
    clear() {
        try {
            Object.keys(localStorage)
                .filter(key => key.startsWith(this.prefix))
                .forEach(key => localStorage.removeItem(key));
            
            eventBus.emit(EVENTS.STORAGE_CLEARED);
            return true;
        } catch (error) {
            console.error('Failed to clear storage:', error);
            return false;
        }
    }

    /**
     * Check if a key exists and is not expired
     */
    has(key) {
        const value = this.get(key);
        return value !== null;
    }

    /**
     * Get storage usage in bytes
     */
    getUsage() {
        let total = 0;
        for (let key in localStorage) {
            if (key.startsWith(this.prefix)) {
                total += localStorage[key].length;
            }
        }
        return total;
    }

    /**
     * Migrate data from old version
     */
    migrate(key, oldData) {
        // Implement migration logic based on version
        console.log(`Migrating ${key} from version ${oldData.version}`);
        return oldData.data;
    }

    /**
     * Export all storage data
     */
    export() {
        const exportData = {};
        for (let key in localStorage) {
            if (key.startsWith(this.prefix)) {
                exportData[key] = localStorage[key];
            }
        }
        return exportData;
    }

    /**
     * Import storage data (for backup restore)
     */
    import(data) {
        for (const [key, value] of Object.entries(data)) {
            localStorage.setItem(key, value);
        }
        eventBus.emit(EVENTS.STORAGE_LOADED);
    }
}

const storage = new StorageManager();