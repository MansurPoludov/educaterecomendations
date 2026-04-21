/**
 * UI Components - Dynamic UI elements
 */

class UIComponents {
    constructor() {
        this.init();
    }

    /**
     * Initialize UI components
     */
    init() {
        this.initChips();
        this.initTabs();
        this.initSidebar();
        this.initRangeSliders();
    }

    /**
     * Initialize interest chips
     */
    initChips() {
        const container = document.getElementById('interestsContainer');
        if (!container) return;
        
        // Flatten interests from categories
        const allInterests = [];
        for (const category of INTERESTS_CATEGORIES) {
            allInterests.push(...category.items);
        }
        
        container.innerHTML = allInterests.map(interest => `
            <div class="chip" data-interest="${interest}">${interest}</div>
        `).join('');
        
        // Add click handlers
        container.querySelectorAll('.chip').forEach(chip => {
            chip.addEventListener('click', () => {
                chip.classList.toggle('selected');
                const interests = Array.from(container.querySelectorAll('.chip.selected'))
                    .map(c => c.dataset.interest);
                stateManager.set('user.profile.interests', interests);
            });
        });
        
        // Load saved interests
        const savedInterests = stateManager.get('user.profile.interests') || [];
        savedInterests.forEach(interest => {
            const chip = container.querySelector(`[data-interest="${interest}"]`);
            if (chip) chip.classList.add('selected');
        });
    }

    /**
     * Initialize learning format checkboxes
     */
    initFormatCheckboxes() {
        const container = document.getElementById('formatContainer');
        if (!container) return;
        
        container.innerHTML = LEARNING_FORMATS.map(format => `
            <label class="checkbox-label">
                <input type="checkbox" value="${format.id}" data-format="${format.id}">
                <span>${format.icon}</span>
                <span>${format.label}</span>
            </label>
        `).join('');
        
        // Add change handlers
        container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.addEventListener('change', () => {
                const formats = Array.from(container.querySelectorAll('input:checked'))
                    .map(c => c.value);
                stateManager.set('user.preferences.formats', formats);
            });
        });
        
        // Load saved formats
        const savedFormats = stateManager.get('user.preferences.formats') || [];
        savedFormats.forEach(format => {
            const cb = container.querySelector(`input[value="${format}"]`);
            if (cb) cb.checked = true;
        });
    }

    /**
     * Initialize tabs
     */
    initTabs() {
        const tabs = document.querySelectorAll('.nav-item');
        const contents = document.querySelectorAll('.tab-content');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.dataset.tab;
                
                // Update active states
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                contents.forEach(content => content.classList.remove('active'));
                document.getElementById(`${tabId}Tab`).classList.add('active');
                
                stateManager.set('ui.activeTab', tabId);
                eventBus.emit(EVENTS.UI_TAB_CHANGED, { tab: tabId });
            });
        });
        
        // Load saved tab
        const savedTab = stateManager.get('ui.activeTab');
        if (savedTab) {
            const tab = document.querySelector(`[data-tab="${savedTab}"]`);
            if (tab) tab.click();
        }
    }

    /**
     * Initialize sidebar toggle
     */
    initSidebar() {
        const toggle = document.getElementById('sidebarToggle');
        const sidebar = document.querySelector('.sidebar');
        
        if (toggle && sidebar) {
            toggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }
    }

    /**
     * Initialize range sliders
     */
    initRangeSliders() {
        // Time slider
        const timeSlider = document.getElementById('timeRange');
        const timeValue = document.getElementById('timeValue');
        
        if (timeSlider && timeValue) {
            timeSlider.addEventListener('input', (e) => {
                const value = e.target.value;
                timeValue.textContent = `${value} hours/week`;
                stateManager.set('user.preferences.timePerWeek', parseInt(value));
            });
            
            const savedTime = stateManager.get('user.preferences.timePerWeek');
            if (savedTime) {
                timeSlider.value = savedTime;
                timeValue.textContent = `${savedTime} hours/week`;
            }
        }
        
        // Salary slider
        const salarySlider = document.getElementById('targetSalary');
        const salaryValue = document.getElementById('salaryValue');
        
        if (salarySlider && salaryValue) {
            salarySlider.addEventListener('input', (e) => {
                const value = e.target.value;
                salaryValue.textContent = `$${parseInt(value).toLocaleString()}`;
                stateManager.set('user.targetSalary', parseInt(value));
            });
            
            const savedSalary = stateManager.get('user.targetSalary');
            if (savedSalary) {
                salarySlider.value = savedSalary;
                salaryValue.textContent = `$${savedSalary.toLocaleString()}`;
            }
        }
    }

    /**
     * Update API status indicator
     */
    updateApiStatus() {
        const statusBadge = document.getElementById('apiStatus');
        if (!statusBadge) return;
        
        const status = stateManager.get('api.status');
        statusBadge.textContent = status === 'online' ? 'online' : 'offline';
        statusBadge.className = `status-badge ${status === 'online' ? 'online' : 'offline'}`;
    }

    /**
     * Show loading state
     */
    showLoading() {
        stateManager.set('ui.isLoading', true);
        eventBus.emit(EVENTS.UI_LOADING_START);
        
        const container = document.getElementById('resultsContainer');
        if (container) {
            container.innerHTML = `
                <div class="loading-state">
                    <div class="loading-spinner"></div>
                    <p>Analyzing your profile...</p>
                    <p class="loading-subtitle">AI is finding the best programs for you</p>
                </div>
            `;
        }
    }

    /**
     * Hide loading state
     */
    hideLoading() {
        stateManager.set('ui.isLoading', false);
        eventBus.emit(EVENTS.UI_LOADING_END);
    }
}

const uiComponents = new UIComponents();