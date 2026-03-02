export const ScoreSystem = {
    coins: 0,
    streak: 0,
    stageStars: {}, // { 'c_greetings': 5, 'c_emotions': 4, ... }
    init() {
        this.coins = parseInt(localStorage.getItem('eng_coins')) || 0;
        this.stageStars = JSON.parse(localStorage.getItem('eng_stage_stars')) || {};
        this.updateStreak();
    },
    updateStreak() {
        const lastDate = localStorage.getItem('eng_last_date');
        const today = new Date().toDateString();

        if (lastDate !== today) {
            this.streak = parseInt(localStorage.getItem('eng_streak')) || 0;
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (lastDate === yesterday.toDateString()) {
                this.streak++;
            } else if (lastDate) {
                this.streak = 1;
            } else {
                this.streak = 1;
            }
            localStorage.setItem('eng_streak', this.streak);
            localStorage.setItem('eng_last_date', today);
        } else {
            this.streak = parseInt(localStorage.getItem('eng_streak')) || 0;
        }
    },
    addCoins(amount) {
        this.coins += amount;
        localStorage.setItem('eng_coins', this.coins);
    },
    spendCoins(amount) {
        if (this.coins >= amount) {
            this.coins -= amount;
            localStorage.setItem('eng_coins', this.coins);
            return true;
        }
        return false;
    },
    saveStars(stageId, stars) {
        // Keep the highest stars earned
        if (!this.stageStars[stageId] || stars > this.stageStars[stageId]) {
            this.stageStars[stageId] = stars;
            localStorage.setItem('eng_stage_stars', JSON.stringify(this.stageStars));
        }
    }
};
