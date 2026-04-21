/**
 * Form Handler - Manages all form inputs and data binding
 */

class FormHandler {
    constructor() {
        this.formElements = new Map();
        this.init();
    }

    /**
     * Initialize form handling
     */
    init() {
        this.cacheFormElements();
        this.bindFormEvents();
        this.loadInitialValues();
        this.setupAutoSave();
    }

    /**
     * Cache all form elements
     */
    cacheFormElements() {
        const elements = {
            // Profile tab
            edu_level: document.getElementById('edu_level'),
            field: document.getElementById('field'),
            experience: document.getElementById('experience'),
            goal: document.getElementById('goal'),
            context: document.getElementById('context'),
            
            // Preferences tab
            timeRange: document.getElementById('timeRange'),
            budget: document.getElementById('budget'),
            lang: document.getElementById('lang'),
            targetSalary: document.getElementById('targetSalary'),
            
            // Duration radios
            durationRadios: document.querySelectorAll('input[name="duration"]')
        };
        
        for (const [key, element] of Object.entries(elements)) {
            if (element) this.formElements.set(key, element);
        }
    }

    /**
     * Bind events to form elements
     */
    bindFormEvents() {
        // Text inputs
        const fieldInput = this.formElements.get('field');
        if (fieldInput) {
            fieldInput.addEventListener('input', (e) => {
                stateManager.set('user.profile.professionalField', e.target.value);
            });
        }
        
        const contextInput = this.formElements.get('context');
        if (contextInput) {
            contextInput.addEventListener('input', (e) => {
                stateManager.set('user.profile.context', e.target.value);
            });
        }
        
        // Select dropdowns
        const eduLevel = this.formElements.get('edu_level');
        if (eduLevel) {
            eduLevel.addEventListener('change', (e) => {
                stateManager.set('user.profile.educationLevel', e.target.value);
            });
        }
        
        const goalSelect = this.formElements.get('goal');
        if (goalSelect) {
            goalSelect.addEventListener('change', (e) => {
                stateManager.set('user.profile.goals', e.target.value);
            });
        }
        
        const budgetSelect = this.formElements.get('budget');
        if (budgetSelect) {
            budgetSelect.addEventListener('change', (e) => {
                stateManager.set('user.preferences.budget', e.target.value);
            });
        }
        
        const langSelect = this.formElements.get('lang');
        if (langSelect) {
            langSelect.addEventListener('change', (e) => {
                stateManager.set('user.preferences.language', e.target.value);
            });
        }
        
        // Experience input
        const experienceInput = this.formElements.get('experience');
        if (experienceInput) {
            experienceInput.addEventListener('input', (e) => {
                stateManager.set('user.profile.experience', parseInt(e.target.value) || 0);
            });
        }
        
        // Duration radios
        const durationRadios = this.formElements.get('durationRadios');
        if (durationRadios) {
            durationRadios.forEach(radio => {
                radio.addEventListener('change', (e) => {
                    if (e.target.checked) {
                        stateManager.set('user.preferences.preferredDuration', e.target.value);
                    }
                });
            });
        }
    }

    /**
     * Load initial values from state
     */
    loadInitialValues() {
        // Load profile data
        const profile = stateManager.get('user.profile');
        const preferences = stateManager.get('user.preferences');
        
        // Set form values
        this.setValue('edu_level', profile.educationLevel);
        this.setValue('field', profile.professionalField);
        this.setValue('experience', profile.experience);
        this.setValue('goal', profile.goals);
        this.setValue('context', profile.context);
        this.setValue('budget', preferences.budget);
        this.setValue('lang', preferences.language);
        this.setValue('timeRange', preferences.timePerWeek);
        
        // Set duration radio
        if (preferences.preferredDuration) {
            const radio = document.querySelector(`input[name="duration"][value="${preferences.preferredDuration}"]`);
            if (radio) radio.checked = true;
        }
        
        // Update display values
        this.updateDisplayValues();
    }

    /**
     * Set form element value
     */
    setValue(elementId, value) {
        const element = this.formElements.get(elementId);
        if (element && value !== undefined && value !== null && value !== '') {
            element.value = value;
        }
    }

    /**
     * Update display values for sliders etc
     */
    updateDisplayValues() {
        const timeRange = this.formElements.get('timeRange');
        const timeValue = document.getElementById('timeValue');
        if (timeRange && timeValue) {
            timeValue.textContent = `${timeRange.value} hours/week`;
        }
        
        const salarySlider = this.formElements.get('targetSalary');
        const salaryValue = document.getElementById('salaryValue');
        if (salarySlider && salaryValue) {
            salaryValue.textContent = `$${parseInt(salarySlider.value).toLocaleString()}`;
        }
    }

    /**
     * Setup auto-save for form data
     */
    setupAutoSave() {
        let saveTimeout;
        
        // Subscribe to state changes for auto-save
        stateManager.subscribe('user.profile', () => {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                console.log('Auto-saving profile data...');
                // State manager already persists, just log
            }, 1000);
        });
        
        stateManager.subscribe('user.preferences', () => {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                console.log('Auto-saving preferences...');
            }, 1000);
        });
    }

    /**
     * Validate all form data
     */
    validateForm() {
        const profile = stateManager.get('user.profile');
        const errors = [];
        
        if (!profile.educationLevel) {
            errors.push('Education level is required');
        }
        
        if (!profile.goals) {
            errors.push('Career goal is required');
        }
        
        if (errors.length > 0) {
            eventBus.emit(EVENTS.UI_TOAST_SHOW, {
                message: `Please fix: ${errors.join(', ')}`,
                type: 'warning'
            });
            return false;
        }
        
        return true;
    }

    /**
     * Reset all form data
     */
    resetForm() {
        // Reset state
        stateManager.reset();
        
        // Reset form elements
        this.setValue('edu_level', '');
        this.setValue('field', '');
        this.setValue('experience', 0);
        this.setValue('goal', '');
        this.setValue('context', '');
        this.setValue('budget', 'free');
        this.setValue('lang', 'any');
        this.setValue('timeRange', 10);
        
        // Reset duration radios
        const durationRadios = this.formElements.get('durationRadios');
        if (durationRadios) {
            durationRadios.forEach(radio => {
                if (radio.value === 'medium') radio.checked = true;
            });
        }
        
        // Reset chips
        const chips = document.querySelectorAll('.chip');
        chips.forEach(chip => chip.classList.remove('selected'));
        
        // Reset checkboxes
        const checkboxes = document.querySelectorAll('#formatContainer input');
        checkboxes.forEach(cb => cb.checked = false);
        
        // Update displays
        this.updateDisplayValues();
        
        eventBus.emit(EVENTS.UI_TOAST_SHOW, {
            message: 'Form reset successfully',
            type: 'success'
        });
    }

    /**
     * Get all form data as an object
     */
    getFormData() {
        return {
            profile: stateManager.get('user.profile'),
            preferences: stateManager.get('user.preferences'),
            targetSalary: stateManager.get('user.targetSalary')
        };
    }
}

const formHandler = new FormHandler();