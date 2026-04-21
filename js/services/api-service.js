/**
 * API Service - Handles all external API calls
 * Supports OpenRouter with fallback models
 */

class APIService {
    constructor() {
        this.config = API_CONFIG.OPENROUTER;
        this.retryAttempts = API_CONFIG.RETRY_ATTEMPTS;
        this.retryDelay = API_CONFIG.RETRY_DELAY;
        this.currentModelIndex = 0;
    }

    /**
     * Set API key
     */
    setApiKey(key) {
        stateManager.set('api.key', key);
        this.validateKey(key);
    }

    /**
     * Get current API key
     */
    getApiKey() {
        return stateManager.get('api.key');
    }

    /**
     * Validate API key
     */
    async validateKey(key) {
        if (!key) return false;
        
        try {
            const response = await fetch('https://openrouter.ai/api/v1/auth/key', {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${key}` }
            });
            
            const isValid = response.ok;
            stateManager.set('api.status', isValid ? 'online' : 'offline');
            stateManager.set('api.lastChecked', Date.now());
            
            eventBus.emit(EVENTS.API_STATUS_CHANGED, { status: isValid ? 'online' : 'offline' });
            
            return isValid;
        } catch (error) {
            stateManager.set('api.status', 'offline');
            return false;
        }
    }

    /**
     * Call API with retry logic
     */
    async call(prompt, model = null) {
        const key = this.getApiKey();
        if (!key) {
            throw new Error('API key not configured');
        }

        eventBus.emit(EVENTS.API_REQUEST_START);

        let lastError = null;
        const modelsToTry = model ? [model] : this.config.models;

        for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
            for (let i = 0; i < modelsToTry.length; i++) {
                const currentModel = modelsToTry[i];
                
                try {
                    const result = await this.makeRequest(key, currentModel, prompt);
                    eventBus.emit(EVENTS.API_REQUEST_END, { success: true, model: currentModel });
                    return result;
                } catch (error) {
                    lastError = error;
                    console.warn(`Model ${currentModel} failed (attempt ${attempt}):`, error.message);
                    
                    if (attempt < this.retryAttempts) {
                        await this.delay(this.retryDelay * attempt);
                    }
                }
            }
        }

        eventBus.emit(EVENTS.API_ERROR, { error: lastError });
        throw lastError;
    }

    /**
     * Make single API request
     */
    async makeRequest(key, model, prompt) {
        const response = await fetch(this.config.url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${key}`,
                'HTTP-Referer': window.location.origin,
                'X-Title': 'EduAI Pro'
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    {
                        role: 'system',
                        content: this.getSystemPrompt()
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: this.config.temperature,
                max_tokens: this.config.maxTokens
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || `HTTP ${response.status}`);
        }

        const data = await response.json();
        const text = data.choices[0]?.message?.content || '';
        
        return this.parseResponse(text);
    }

    /**
     * Get system prompt for AI
     */
    getSystemPrompt() {
        return `You are EduAI Pro, an expert educational recommendation system with 10+ years of experience in career counseling and educational technology.

Your expertise includes:
- Global education landscape (universities, bootcamps, online platforms)
- Career progression paths and skill requirements
- Budget optimization for learning
- Time management and learning efficiency

You provide personalized, actionable recommendations based on each user's unique profile.

CRITICAL RULES:
1. Always consider the user's professional field as the PRIMARY factor
2. Provide specific platform names and course titles
3. Include realistic time and cost estimates
4. Explain WHY each recommendation fits the user's specific situation
5. Be honest about prerequisites and difficulty levels

Return ONLY valid JSON. No markdown, no explanations outside JSON.`;
    }

    /**
     * Parse API response
     */
    parseResponse(text) {
        // Clean markdown
        let clean = text.replace(/```json\s*/g, '').replace(/```\s*$/g, '').trim();
        
        // Extract JSON object
        const jsonMatch = clean.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('No JSON found in response');
        }

        try {
            const parsed = JSON.parse(jsonMatch[0]);
            
            // Validate structure
            if (!parsed.recommendations || !Array.isArray(parsed.recommendations)) {
                throw new Error('Invalid response structure');
            }
            
            return parsed;
        } catch (error) {
            throw new Error(`Failed to parse response: ${error.message}`);
        }
    }

    /**
     * Delay helper for retries
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

const apiService = new APIService();