/**
 * App - Main application entry point
 * Initializes and orchestrates all modules
 */

class App {
    constructor() {
        this.isInitialized = false;
        this.startTime = Date.now();
    }

    /**
     * Initialize the application
     */
    async init() {
        console.log('🚀 EduAI Pro initializing...');
        
        // Check if already initialized
        if (this.isInitialized) {
            console.warn('App already initialized');
            return;
        }
        
        try {
            // Initialize core services
            await this.initCore();
            
            // Initialize UI components
            this.initUI();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Load saved API key
            this.loadApiKey();
            
            // Mark as initialized
            this.isInitialized = true;
            
            // Log initialization time
            const initTime = Date.now() - this.startTime;
            console.log(`✅ EduAI Pro initialized in ${initTime}ms`);
            
            // Show welcome message
            this.showWelcomeMessage();
            
        } catch (error) {
            console.error('❌ Failed to initialize app:', error);
            this.showError('Failed to initialize application. Please refresh the page.');
        }
    }

    /**
     * Initialize core services
     */
    async initCore() {
        // Check API status
        const apiKey = stateManager.get('api.key');
        if (apiKey) {
            const isValid = await apiService.validateKey(apiKey);
            if (isValid) {
                uiComponents.updateApiStatus();
            }
        }
        
        // Load recommendation history
        const history = stateManager.get('recommendations.history');
        if (history && history.length > 0) {
            console.log(`Loaded ${history.length} recommendations from history`);
        }
    }

    /**
     * Initialize UI components
     */
    initUI() {
        // UI Components already initialized via their constructors
        // But we need to ensure they're ready
        
        // Update API status display
        uiComponents.updateApiStatus();
        
        // Initialize format checkboxes
        if (typeof uiComponents.initFormatCheckboxes === 'function') {
            uiComponents.initFormatCheckboxes();
        }
    }

    /**
     * Setup global event listeners
     */
    setupEventListeners() {
        // Generate button
        const generateBtn = document.getElementById('generateBtn');
        if (generateBtn) {
            generateBtn.addEventListener('click', async () => {
                await this.handleGenerateRecommendations();
            });
        }
        
        // Reset button
        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.handleReset();
            });
        }
        
        // Save API key button
        const saveKeyBtn = document.getElementById('saveKeyBtn');
        if (saveKeyBtn) {
            saveKeyBtn.addEventListener('click', async () => {
                await this.handleSaveApiKey();
            });
        }
        
        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.handleExport();
            });
        }
        
        // Share button
        const shareBtn = document.getElementById('shareBtn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                this.handleShare();
            });
        }
        
        // Retry event
        eventBus.on('recommendation:retry', () => {
            this.handleGenerateRecommendations();
        });
        
        // Loading state events
        eventBus.on(EVENTS.UI_LOADING_START, () => {
            resultsRenderer.renderLoading();
        });
        
        eventBus.on(EVENTS.UI_LOADING_END, () => {
            // Loading ended, results already rendered
        });
        
        // API status events
        eventBus.on(EVENTS.API_STATUS_CHANGED, ({ status }) => {
            uiComponents.updateApiStatus();
            if (status === 'online') {
                eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                    message: 'API connected successfully!',
                    type: 'success'
                });
            }
        });
    }

    /**
     * Handle generate recommendations
     */
    async handleGenerateRecommendations() {
        // Validate form
        if (!formHandler.validateForm()) {
            return;
        }
        
        // Show loading
        resultsRenderer.renderLoading();
        
        // Generate recommendations
        const recommendations = await recommendationEngine.generateRecommendations();
        
        if (recommendations) {
            resultsRenderer.render(recommendations);
            
            // Track analytics
            this.trackEvent('recommendations_generated', {
                count: recommendations.recommendations?.length || 0,
                source: stateManager.get('api.status') === 'online' ? 'api' : 'fallback'
            });
        } else {
            resultsRenderer.renderError('Failed to generate recommendations. Please try again.');
        }
    }

    /**
     * Handle reset
     */
    handleReset() {
        if (confirm('Are you sure you want to reset all your data? This cannot be undone.')) {
            formHandler.resetForm();
            resultsRenderer.renderEmpty();
            
            eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                message: 'All data has been reset',
                type: 'success'
            });
            
            this.trackEvent('app_reset');
        }
    }

    /**
     * Handle save API key
     */
    async handleSaveApiKey() {
        const apiKeyInput = document.getElementById('apiKey');
        const key = apiKeyInput?.value?.trim();
        
        if (!key) {
            eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                message: 'Please enter an API key',
                type: 'warning'
            });
            return;
        }
        
        // Show validating state
        const saveBtn = document.getElementById('saveKeyBtn');
        const originalText = saveBtn?.textContent;
        if (saveBtn) {
            saveBtn.textContent = 'Validating...';
            saveBtn.disabled = true;
        }
        
        try {
            // Validate key
            const isValid = await apiService.validateKey(key);
            
            if (isValid) {
                apiService.setApiKey(key);
                eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                    message: '✅ API key saved and validated!',
                    type: 'success'
                });
            } else {
                eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                    message: '❌ Invalid API key. Please check and try again.',
                    type: 'error'
                });
            }
        } catch (error) {
            eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                message: `Error validating API key: ${error.message}`,
                type: 'error'
            });
        } finally {
            if (saveBtn) {
                saveBtn.textContent = originalText;
                saveBtn.disabled = false;
            }
        }
    }

    /**
     * Handle export recommendations
     */
    handleExport() {
        const recommendations = stateManager.get('recommendations.current');
        
        if (!recommendations || !recommendations.recommendations) {
            eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                message: 'No recommendations to export',
                type: 'warning'
            });
            return;
        }
        
        const exportData = {
            generatedAt: new Date().toISOString(),
            userProfile: stateManager.get('user.profile'),
            userPreferences: stateManager.get('user.preferences'),
            analysis: recommendations.analysis,
            recommendations: recommendations.recommendations
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `eduai-recommendations-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        eventBus.emit(EVENTS.UI_TOAST_SHOW, {
            message: 'Recommendations exported successfully!',
            type: 'success'
        });
        
        this.trackEvent('export_recommendations');
    }

    /**
     * Handle share recommendations
     */
    async handleShare() {
        const recommendations = stateManager.get('recommendations.current');
        
        if (!recommendations || !recommendations.recommendations) {
            eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                message: 'No recommendations to share',
                type: 'warning'
            });
            return;
        }
        
        const shareText = `Check out my personalized education recommendations from EduAI Pro!\n\nTop pick: ${recommendations.recommendations[0]?.title} (${recommendations.recommendations[0]?.match}% match)`;
        
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'EduAI Pro Recommendations',
                    text: shareText,
                    url: window.location.href
                });
                this.trackEvent('share_recommendations');
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Share failed:', error);
                }
            }
        } else {
            // Fallback: copy to clipboard
            await navigator.clipboard.writeText(shareText);
            eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                message: 'Share text copied to clipboard!',
                type: 'success'
            });
        }
    }

    /**
     * Load saved API key
     */
    loadApiKey() {
        const savedKey = stateManager.get('api.key');
        const apiKeyInput = document.getElementById('apiKey');
        
        if (savedKey && apiKeyInput) {
            apiKeyInput.value = savedKey;
            // Validate silently in background
            apiService.validateKey(savedKey).then(isValid => {
                if (isValid) {
                    eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                        message: 'API key loaded and validated',
                        type: 'success'
                    });
                }
            });
        }
    }

    /**
     * Show welcome message
     */
    showWelcomeMessage() {
        const hasSeenWelcome = localStorage.getItem('eduai_welcome_shown');
        
        if (!hasSeenWelcome) {
            setTimeout(() => {
                eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                    message: '👋 Welcome to EduAI Pro! Fill out your profile to get personalized recommendations.',
                    type: 'info',
                    duration: 6000
                });
                localStorage.setItem('eduai_welcome_shown', 'true');
            }, 1000);
        }
    }

    /**
     * Track analytics event
     */
    trackEvent(eventName, eventData = {}) {
        console.log(`[Analytics] ${eventName}:`, eventData);
        
        // Here you can add integration with analytics services
        // like Google Analytics, Mixpanel, etc.
        
        // Store in localStorage for basic analytics
        const analytics = JSON.parse(localStorage.getItem('eduai_analytics') || '[]');
        analytics.push({
            event: eventName,
            data: eventData,
            timestamp: Date.now()
        });
        
        // Keep last 100 events
        while (analytics.length > 100) analytics.shift();
        localStorage.setItem('eduai_analytics', JSON.stringify(analytics));
    }

    /**
     * Show error message
     */
    showError(message) {
        eventBus.emit(EVENTS.UI_TOAST_SHOW, {
            message: message,
            type: 'error',
            duration: 5000
        });
    }
}

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
    
    // Make available globally for debugging
    window.app = app;
    window.stateManager = stateManager;
    window.eventBus = eventBus;
});