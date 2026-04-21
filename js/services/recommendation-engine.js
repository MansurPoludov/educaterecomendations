/**
 * Recommendation Engine - Core intelligence
 * Orchestrates API calls and fallback logic
 */

class RecommendationEngine {
    constructor() {
        this.isProcessing = false;
        this.currentRequestId = null;
    }

    /**
     * Generate recommendations based on user profile
     */
    async generateRecommendations() {
        if (this.isProcessing) {
            eventBus.emit(EVENTS.UI_TOAST_SHOW, { message: 'Already generating recommendations...', type: 'warning' });
            return null;
        }

        const requestId = this.generateRequestId();
        this.currentRequestId = requestId;
        this.isProcessing = true;

        eventBus.emit(EVENTS.RECOMMENDATION_START, { requestId });

        try {
            // Collect user data
            const userProfile = this.collectUserProfile();
            
            // Validate required fields
            const validation = this.validateProfile(userProfile);
            if (!validation.valid) {
                throw new Error(validation.message);
            }

            // Build prompt for AI
            const prompt = this.buildPrompt(userProfile);
            
            let result;
            
            // Try API first if key is available
            const apiKey = stateManager.get('api.key');
            if (apiKey && stateManager.get('api.status') === 'online') {
                try {
                    result = await apiService.call(prompt);
                    eventBus.emit(EVENTS.RECOMMENDATION_SUCCESS, { requestId, source: 'api' });
                } catch (apiError) {
                    console.warn('API failed, using fallback:', apiError);
                    eventBus.emit(EVENTS.UI_TOAST_SHOW, { 
                        message: 'Using local recommendations (API temporarily unavailable)', 
                        type: 'warning' 
                    });
                    result = fallbackEngine.getRecommendations(userProfile);
                    eventBus.emit(EVENTS.RECOMMENDATION_SUCCESS, { requestId, source: 'fallback' });
                }
            } else {
                // Use fallback engine
                result = fallbackEngine.getRecommendations(userProfile);
                eventBus.emit(EVENTS.RECOMMENDATION_SUCCESS, { requestId, source: 'fallback' });
                
                if (!apiKey) {
                    eventBus.emit(EVENTS.UI_TOAST_SHOW, { 
                        message: 'Add your API key for personalized AI recommendations!', 
                        type: 'info' 
                    });
                }
            }
            
            // Save to history
            this.saveToHistory(result, userProfile);
            
            // Update state
            stateManager.set('recommendations.current', result);
            
            return result;
            
        } catch (error) {
            console.error('Recommendation generation failed:', error);
            eventBus.emit(EVENTS.RECOMMENDATION_ERROR, { requestId, error: error.message });
            eventBus.emit(EVENTS.UI_TOAST_SHOW, { 
                message: `Failed to generate recommendations: ${error.message}`, 
                type: 'error' 
            });
            return null;
        } finally {
            if (this.currentRequestId === requestId) {
                this.isProcessing = false;
                this.currentRequestId = null;
            }
        }
    }

    /**
     * Collect user profile from state
     */
    collectUserProfile() {
        const profile = stateManager.get('user.profile');
        const preferences = stateManager.get('user.preferences');
        
        return {
            level: profile.educationLevel,
            field: profile.professionalField,
            experience: profile.experience,
            interests: profile.interests,
            goal: profile.goals,
            context: profile.context,
            time: preferences.timePerWeek,
            budget: preferences.budget,
            lang: preferences.language,
            formats: preferences.formats,
            preferredDuration: preferences.preferredDuration,
            targetSalary: stateManager.get('user.targetSalary') || null
        };
    }

    /**
     * Validate user profile
     */
    validateProfile(profile) {
        if (!profile.level) {
            return { valid: false, message: 'Please select your education level' };
        }
        if (!profile.goal) {
            return { valid: false, message: 'Please select your career goal' };
        }
        return { valid: true };
    }

    /**
     * Build prompt for AI
     */
    buildPrompt(profile) {
        return `Generate 4 personalized educational program recommendations.

USER PROFILE:
- Education Level: ${profile.level}
- Professional Field: ${profile.field || 'Not specified (but VERY IMPORTANT)'}
- Years Experience: ${profile.experience}
- Interests: ${profile.interests.join(', ') || 'Not specified'}
- Career Goal: ${profile.goal}
- Time Available: ${profile.time} hours/week
- Monthly Budget: ${profile.budget}
- Preferred Language: ${profile.lang}
- Preferred Formats: ${profile.formats.join(', ') || 'Any'}
- Additional Context: ${profile.context || 'None'}

CRITICAL INSTRUCTION: The professional field (${profile.field || 'user\'s field'}) is the MOST IMPORTANT factor. 
If "finance" is mentioned, recommend finance/investment courses. If "programming" - recommend coding courses.

Return ONLY JSON in this exact format:
{
  "analysis": "Brief profile analysis (2-3 sentences about their situation and needs)",
  "recommendations": [
    {
      "title": "Course Name",
      "provider": "Platform/Institution",
      "icon": "relevant emoji",
      "description": "Why this fits (2-3 sentences)",
      "level": "Beginner/Intermediate/Advanced",
      "duration": "X weeks/months",
      "format": "Online/Hybrid/In-person",
      "price": "Cost or Free",
      "match": 85
    }
  ]
}

Generate 4 recommendations. Make them specific, realistic, and tailored to their field and goals.`;
    }

    /**
     * Save recommendation to history
     */
    saveToHistory(result, profile) {
        const history = stateManager.get('recommendations.history') || [];
        
        const historyEntry = {
            id: this.generateRequestId(),
            timestamp: Date.now(),
            profile: { ...profile },
            recommendations: result.recommendations,
            analysis: result.analysis
        };
        
        // Keep last 20 recommendations
        const updatedHistory = [historyEntry, ...history].slice(0, 20);
        stateManager.set('recommendations.history', updatedHistory);
        
        eventBus.emit(EVENTS.RECOMMENDATION_SAVED, { id: historyEntry.id });
    }

    /**
     * Get recommendation history
     */
    getHistory() {
        return stateManager.get('recommendations.history') || [];
    }

    /**
     * Clear recommendation history
     */
    clearHistory() {
        stateManager.set('recommendations.history', []);
        eventBus.emit(EVENTS.UI_TOAST_SHOW, { message: 'History cleared', type: 'success' });
    }

    /**
     * Generate unique request ID
     */
    generateRequestId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}

const recommendationEngine = new RecommendationEngine();