/**
 * Fallback Engine - Local recommendation system
 * Used when API is unavailable or for quick suggestions
 */

class FallbackEngine {
    constructor() {
        this.courseDatabase = this.initCourseDatabase();
    }

    /**
     * Initialize course database
     */
    initCourseDatabase() {
        return {
            finance: {
                keywords: ['финанс', 'экономик', 'инвестиц', 'банк', 'деньги', 'finance', 'investment', 'trading'],
                courses: [
                    {
                        title: 'Financial Markets and Investment Strategies',
                        provider: 'Yale University / Coursera',
                        icon: '📈',
                        level: 'Beginner',
                        duration: '8 weeks',
                        format: 'Online',
                        price: 'Free (audit)',
                        description: 'Taught by Nobel laureate Robert Shiller. Learn about financial markets, behavioral finance, and investment strategies.',
                        outcomes: ['Understand market dynamics', 'Build investment portfolio', 'Risk management']
                    },
                    {
                        title: 'Financial Analysis and Excel Modeling',
                        provider: 'Corporate Finance Institute',
                        icon: '📊',
                        level: 'Intermediate',
                        duration: '12 weeks',
                        format: 'Online',
                        price: 'Free trial available',
                        description: 'Master financial modeling, valuation, and Excel for business analysis.',
                        outcomes: ['Financial modeling', 'Valuation techniques', 'Dashboard creation']
                    },
                    {
                        title: 'Personal Finance and Wealth Management',
                        provider: 'Purdue University / edX',
                        icon: '💰',
                        level: 'Beginner',
                        duration: '6 weeks',
                        format: 'Online',
                        price: 'Free',
                        description: 'Learn budgeting, saving, investing, and retirement planning.',
                        outcomes: ['Budget creation', 'Investment basics', 'Retirement planning']
                    }
                ]
            },
            technology: {
                keywords: ['программирова', 'разработк', 'code', 'python', 'javascript', 'web', 'data science', 'ai', 'ml'],
                courses: [
                    {
                        title: 'CS50: Introduction to Computer Science',
                        provider: 'Harvard University / edX',
                        icon: '🎓',
                        level: 'Beginner',
                        duration: '12 weeks',
                        format: 'Online',
                        price: 'Free',
                        description: 'Harvard\'s famous intro to CS. Learn algorithms, data structures, and programming fundamentals.',
                        outcomes: ['Programming in C, Python, SQL', 'Web development', 'Algorithm design']
                    },
                    {
                        title: 'The Complete Web Development Bootcamp',
                        provider: 'Udemy / Dr. Angela Yu',
                        icon: '🌐',
                        level: 'Beginner',
                        duration: '12 weeks',
                        format: 'Self-paced',
                        price: '$15-30 (on sale)',
                        description: 'Full-stack web development with HTML, CSS, JavaScript, React, Node.js, and MongoDB.',
                        outcomes: ['Build full-stack apps', 'Portfolio projects', 'Freelance ready']
                    },
                    {
                        title: 'Machine Learning Specialization',
                        provider: 'DeepLearning.AI / Coursera',
                        icon: '🤖',
                        level: 'Intermediate',
                        duration: '12 weeks',
                        format: 'Online',
                        price: 'Free (audit)',
                        description: 'Andrew Ng\'s updated ML course. Learn supervised learning, neural networks, and AI applications.',
                        outcomes: ['Build ML models', 'TensorFlow basics', 'Real-world applications']
                    }
                ]
            },
            business: {
                keywords: ['бизнес', 'менеджмент', 'управление', 'business', 'management', 'leadership', 'marketing'],
                courses: [
                    {
                        title: 'MBA-level Business Strategy',
                        provider: 'University of Virginia / Coursera',
                        icon: '🏢',
                        level: 'Intermediate',
                        duration: '8 weeks',
                        format: 'Online',
                        price: 'Free (audit)',
                        description: 'Learn strategic thinking, competitive analysis, and business model innovation.',
                        outcomes: ['Strategic frameworks', 'Competitive analysis', 'Business modeling']
                    },
                    {
                        title: 'Digital Marketing Specialization',
                        provider: 'University of Illinois / Coursera',
                        icon: '📢',
                        level: 'Beginner',
                        duration: '8 weeks',
                        format: 'Online',
                        price: 'Free (audit)',
                        description: 'Master SEO, social media marketing, content strategy, and analytics.',
                        outcomes: ['SEO optimization', 'Social media campaigns', 'Marketing analytics']
                    }
                ]
            },
            design: {
                keywords: ['дизайн', 'design', 'ui', 'ux', 'figma', 'графическ'],
                courses: [
                    {
                        title: 'Google UX Design Certificate',
                        provider: 'Google / Coursera',
                        icon: '🎨',
                        level: 'Beginner',
                        duration: '6 months',
                        format: 'Online',
                        price: '$39/month',
                        description: 'Professional certificate from Google. Learn UX research, wireframing, prototyping, and testing.',
                        outcomes: ['UX portfolio', 'Figma mastery', 'Job-ready skills']
                    }
                ]
            }
        };
    }

    /**
     * Get recommendations based on user profile
     */
    getRecommendations(formData) {
        const field = (formData.field || '').toLowerCase();
        const interests = formData.interests.map(i => i.toLowerCase());
        const goal = formData.goal;
        const level = formData.level;
        const timePerWeek = parseInt(formData.time) || 10;
        const budget = formData.budget;
        
        // Find matching category
        let category = 'general';
        for (const [cat, data] of Object.entries(this.courseDatabase)) {
            for (const keyword of data.keywords) {
                if (field.includes(keyword) || interests.some(i => i.includes(keyword))) {
                    category = cat;
                    break;
                }
            }
            if (category !== 'general') break;
        }
        
        // Get courses for category
        let courses = [];
        if (category !== 'general' && this.courseDatabase[category]) {
            courses = [...this.courseDatabase[category].courses];
        }
        
        // Add general courses if needed
        if (courses.length < 3) {
            courses.push({
                title: `Professional ${field || 'Career'} Development Program`,
                provider: 'LinkedIn Learning',
                icon: '💼',
                level: 'Beginner',
                duration: 'Flexible',
                format: 'Online',
                price: 'Free with trial',
                description: `Comprehensive program for ${field || 'your field'}. Learn industry-relevant skills and earn certificates.`,
                outcomes: ['Skills certification', 'Portfolio project', 'Networking opportunities']
            });
        }
        
        // Filter by time constraints
        if (timePerWeek < 5) {
            courses = courses.filter(c => c.duration.includes('weeks') || c.duration === 'Flexible');
        }
        
        // Calculate match scores and create recommendations
        const recommendations = courses.slice(0, 4).map((course, index) => {
            let matchScore = 85;
            
            // Adjust match based on relevance
            if (category !== 'general') matchScore += 5;
            if (goal === 'first_job' && course.outcomes?.includes('Job-ready')) matchScore += 5;
            if (budget === 'free' && course.price === 'Free') matchScore += 5;
            if (timePerWeek < 10 && course.duration === 'Flexible') matchScore += 5;
            
            return {
                title: course.title,
                provider: course.provider,
                icon: course.icon,
                description: `${course.description} Perfect for ${this.getGoalDescription(goal)}.`,
                level: course.level,
                duration: course.duration,
                format: course.format,
                price: course.price,
                match: Math.min(matchScore, 97)
            };
        });
        
        // Sort by match score
        recommendations.sort((a, b) => b.match - a.match);
        
        return {
            analysis: this.generateAnalysis(formData, category),
            recommendations: recommendations
        };
    }

    /**
     * Generate personalized analysis
     */
    generateAnalysis(formData, category) {
        const levelMap = {
            high_school: 'a high school student',
            bachelor: 'a university student',
            master: 'a graduate student',
            professional: 'a working professional',
            career_changer: 'someone transitioning careers'
        };
        
        const userLevel = levelMap[formData.level] || 'a learner';
        const goalMap = {
            career_change: 'successfully transition into a new field',
            promotion: 'advance your career',
            first_job: 'land your first role in the industry',
            freelance: 'start earning as a freelancer',
            startup: 'launch your own venture',
            skill_upgrade: 'stay competitive in your field'
        };
        
        const userGoal = goalMap[formData.goal] || 'achieve your professional goals';
        
        return `🎯 **Profile Analysis**

You are ${userLevel} interested in ${formData.field || 'your chosen field'}. 
Your goal is to ${userGoal} with ${formData.time} hours available per week.

Based on your profile, we recommend starting with ${category === 'general' ? 'foundational' : 'specialized'} courses 
that balance theory with practical application. Given your ${formData.budget === 'free' ? 'budget constraints' : 'budget of ' + formData.budget}, 
we've prioritized ${formData.budget === 'free' ? 'free resources' : 'cost-effective options'}.

These recommendations focus on ${this.getStrategyForGoal(formData.goal)} to help you achieve results quickly.`;
    }

    /**
     * Get goal-specific strategy
     */
    getGoalDescription(goal) {
        const strategies = {
            career_change: 'building transferable skills quickly',
            promotion: 'developing leadership and strategic thinking',
            first_job: 'creating a portfolio and interview preparation',
            freelance: 'practical projects and client management',
            startup: 'business fundamentals and execution skills',
            skill_upgrade: 'cutting-edge technologies and methodologies'
        };
        return strategies[goal] || 'practical skill development';
    }

    /**
     * Get strategy for goal
     */
    getStrategyForGoal(goal) {
        const strategies = {
            career_change: 'bridging skill gaps',
            promotion: 'advanced competencies',
            first_job: 'job-ready skills',
            freelance: 'marketable abilities',
            startup: 'actionable knowledge',
            skill_upgrade: 'modern practices'
        };
        return strategies[goal] || 'relevant competencies';
    }
}

const fallbackEngine = new FallbackEngine();