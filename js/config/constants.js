// Educational levels
const EDUCATION_LEVELS = {
    HIGH_SCHOOL: { id: 'high_school', label: 'High School', weight: 1 },
    BACHELOR: { id: 'bachelor', label: "Bachelor's", weight: 2 },
    MASTER: { id: 'master', label: "Master's", weight: 3 },
    GRADUATE: { id: 'graduate', label: 'Graduate', weight: 4 },
    PROFESSIONAL: { id: 'professional', label: 'Professional', weight: 5 },
    CAREER_CHANGER: { id: 'career_changer', label: 'Career Changer', weight: 4 }
};

// Career goals
const CAREER_GOALS = {
    CAREER_CHANGE: { id: 'career_change', label: 'Change Career', priority: 'high' },
    PROMOTION: { id: 'promotion', label: 'Get Promotion', priority: 'high' },
    FIRST_JOB: { id: 'first_job', label: 'First Job', priority: 'critical' },
    FREELANCE: { id: 'freelance', label: 'Start Freelancing', priority: 'high' },
    STARTUP: { id: 'startup', label: 'Launch Startup', priority: 'medium' },
    SKILL_UPGRADE: { id: 'skill_upgrade', label: 'Upgrade Skills', priority: 'medium' }
};

// Learning formats
const LEARNING_FORMATS = [
    { id: 'online', label: 'Online Course', icon: '💻' },
    { id: 'bootcamp', label: 'Bootcamp', icon: '⚡' },
    { id: 'degree', label: 'Degree Program', icon: '🎓' },
    { id: 'mentorship', label: 'Mentorship', icon: '👥' },
    { id: 'self_paced', label: 'Self-Paced', icon: '📚' }
];

// Interests categories
const INTERESTS_CATEGORIES = [
    { category: 'Technology', items: ['AI/ML', 'Web Development', 'Data Science', 'DevOps', 'Mobile Dev', 'Cybersecurity'] },
    { category: 'Business', items: ['Finance', 'Marketing', 'Management', 'Entrepreneurship', 'Sales'] },
    { category: 'Creative', items: ['Design', 'UI/UX', 'Video Editing', 'Photography', 'Writing'] },
    { category: 'Science', items: ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'Psychology'] }
];

// API configuration
const API_CONFIG = {
    OPENROUTER: {
        url: 'https://openrouter.ai/api/v1/chat/completions',
        models: [
            'google/gemini-2.0-flash-exp:free',
            'google/gemini-flash-1.5',
            'microsoft/phi-3-mini-128k:free'
        ],
        maxTokens: 2000,
        temperature: 0.7
    },
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000
};

// Export for browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EDUCATION_LEVELS, CAREER_GOALS, LEARNING_FORMATS, INTERESTS_CATEGORIES, API_CONFIG };
}