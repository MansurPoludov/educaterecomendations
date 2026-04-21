/**
 * Results Renderer - Displays recommendations with animations
 */

class ResultsRenderer {
    constructor() {
        this.container = document.getElementById('resultsContainer');
        this.historyContainer = document.getElementById('historyContainer');
        this.init();
    }

    /**
     * Initialize renderer
     */
    init() {
        eventBus.on(EVENTS.RECOMMENDATION_SUCCESS, (data) => {
            if (data.source === 'api') {
                this.renderSuccessMessage();
            }
        });
    }

    /**
     * Render recommendations
     */
    render(recommendations) {
        if (!this.container) return;
        
        if (!recommendations || !recommendations.recommendations || recommendations.recommendations.length === 0) {
            this.renderEmpty();
            return;
        }
        
        const html = `
            <div class="results-list">
                ${this.renderAnalysis(recommendations.analysis)}
                ${this.renderRecommendations(recommendations.recommendations)}
            </div>
        `;
        
        this.container.innerHTML = html;
        this.animateResults();
        this.updateHistory(recommendations);
    }

    /**
     * Render analysis section
     */
    renderAnalysis(analysis) {
        if (!analysis) return '';
        
        return `
            <div class="analysis-section">
                <div class="analysis-icon">🧠</div>
                <div class="analysis-content">
                    <h3>AI Profile Analysis</h3>
                    <p>${this.escapeHtml(analysis)}</p>
                </div>
            </div>
        `;
    }

    /**
     * Render recommendations list
     */
    renderRecommendations(recommendations) {
        return recommendations.map((rec, index) => `
            <div class="recommendation-card" data-match="${rec.match}" style="animation-delay: ${index * 0.1}s">
                <div class="card-header">
                    <div class="card-icon">${rec.icon || this.getDefaultIcon(rec.level)}</div>
                    <div class="card-title-section">
                        <h3 class="card-title">${this.escapeHtml(rec.title)}</h3>
                        <p class="card-provider">${this.escapeHtml(rec.provider)}</p>
                    </div>
                    <div class="match-score ${this.getMatchClass(rec.match)}">
                        <span class="score-value">${rec.match}%</span>
                        <span class="score-label">Match</span>
                    </div>
                </div>
                
                <div class="card-body">
                    <p class="card-description">${this.escapeHtml(rec.description)}</p>
                    
                    <div class="card-meta">
                        <div class="meta-item">
                            <span class="meta-icon">📊</span>
                            <span class="meta-text">${this.escapeHtml(rec.level)}</span>
                        </div>
                        <div class="meta-item">
                            <span class="meta-icon">⏱️</span>
                            <span class="meta-text">${this.escapeHtml(rec.duration)}</span>
                        </div>
                        <div class="meta-item">
                            <span class="meta-icon">💻</span>
                            <span class="meta-text">${this.escapeHtml(rec.format)}</span>
                        </div>
                        <div class="meta-item">
                            <span class="meta-icon">💰</span>
                            <span class="meta-text">${this.escapeHtml(rec.price)}</span>
                        </div>
                    </div>
                    
                    <div class="match-bar">
                        <div class="match-bar-fill" style="width: 0%" data-target="${rec.match}%"></div>
                    </div>
                </div>
                
                <div class="card-footer">
                    <button class="btn-save" data-course="${this.escapeHtml(rec.title)}">Save to Wishlist</button>
                    <button class="btn-details" data-course="${this.escapeHtml(rec.title)}">View Details →</button>
                </div>
            </div>
        `).join('');
    }

    /**
     * Render empty state
     */
    renderEmpty() {
        if (!this.container) return;
        
        this.container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎓</div>
                <h3>No recommendations yet</h3>
                <p>Fill out your profile and click "Generate Recommendations"</p>
                <div class="empty-tips">
                    <h4>Tips for better recommendations:</h4>
                    <ul>
                        <li>Specify your professional field</li>
                        <li>Select your interests</li>
                        <li>Add your career goal</li>
                        <li>Set your time and budget preferences</li>
                    </ul>
                </div>
            </div>
        `;
    }

    /**
     * Render loading state
     */
    renderLoading() {
        if (!this.container) return;
        
        this.container.innerHTML = `
            <div class="loading-state">
                <div class="loading-spinner"></div>
                <div class="loading-text">
                    <h3>AI is analyzing your profile...</h3>
                    <p>Finding the best educational programs for you</p>
                </div>
                <div class="loading-steps">
                    <div class="step active">📊 Analyzing your background</div>
                    <div class="step">🎯 Matching with programs</div>
                    <div class="step">⭐ Calculating fit scores</div>
                    <div class="step">✨ Generating recommendations</div>
                </div>
            </div>
        `;
    }

    /**
     * Render error state
     */
    renderError(message) {
        if (!this.container) return;
        
        this.container.innerHTML = `
            <div class="error-state">
                <div class="error-icon">⚠️</div>
                <h3>Something went wrong</h3>
                <p>${this.escapeHtml(message)}</p>
                <button class="btn-retry" id="retryBtn">Try Again</button>
            </div>
        `;
        
        const retryBtn = document.getElementById('retryBtn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                eventBus.emit('recommendation:retry');
            });
        }
    }

    /**
     * Update history panel
     */
    updateHistory(recommendations) {
        if (!this.historyContainer) return;
        
        const history = stateManager.get('recommendations.history') || [];
        
        if (history.length === 0) {
            this.historyContainer.innerHTML = `
                <div class="empty-history">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                        <path d="M12 8v4l3 3M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                    </svg>
                    <p>No recommendation history yet</p>
                    <p class="small">Generate your first recommendation to see it here</p>
                </div>
            `;
            return;
        }
        
        this.historyContainer.innerHTML = history.map(item => `
            <div class="history-item" data-id="${item.id}">
                <div class="history-date">${new Date(item.timestamp).toLocaleDateString()}</div>
                <div class="history-preview">
                    <span class="history-field">${item.profile.field || 'General'}</span>
                    <span class="history-count">${item.recommendations.length} programs</span>
                </div>
                <button class="history-load" data-id="${item.id}">Load</button>
            </div>
        `).join('');
        
        // Add load handlers
        this.historyContainer.querySelectorAll('.history-load').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                this.loadFromHistory(id);
            });
        });
    }

    /**
     * Load recommendation from history
     */
    loadFromHistory(id) {
        const history = stateManager.get('recommendations.history') || [];
        const item = history.find(h => h.id === id);
        
        if (item) {
            this.render({
                analysis: item.analysis,
                recommendations: item.recommendations
            });
            
            eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                message: 'Loaded recommendation from history',
                type: 'success'
            });
        }
    }

    /**
     * Animate results appearance
     */
    animateResults() {
        const cards = document.querySelectorAll('.recommendation-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('visible');
            }, index * 100);
        });
        
        // Animate match bars
        setTimeout(() => {
            document.querySelectorAll('.match-bar-fill').forEach(bar => {
                const target = bar.dataset.target;
                bar.style.width = target;
            });
        }, 500);
    }

    /**
     * Render success message for API
     */
    renderSuccessMessage() {
        eventBus.emit(EVENTS.UI_TOAST_SHOW, {
            message: '✨ AI recommendations generated successfully!',
            type: 'success'
        });
    }

    /**
     * Get match class based on score
     */
    getMatchClass(score) {
        if (score >= 90) return 'match-excellent';
        if (score >= 80) return 'match-good';
        if (score >= 70) return 'match-average';
        return 'match-low';
    }

    /**
     * Get default icon based on level
     */
    getDefaultIcon(level) {
        const icons = {
            Beginner: '🌱',
            Intermediate: '📚',
            Advanced: '🎯'
        };
        return icons[level] || '📖';
    }

    /**
     * Escape HTML
     */
    escapeHtml(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
}

const resultsRenderer = new ResultsRenderer();