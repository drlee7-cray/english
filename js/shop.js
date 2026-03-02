export const avatars = [];

export const ShopSystem = {
    unlocked: ['a1'],
    equipped: 'a1',
    async init() {
        try {
            const response = await fetch('data/avatars.json');
            const data = await response.json();
            avatars.push(...data);
        } catch (e) {
            console.error('Failed to load avatars', e);
        }

        const savedUnlocked = localStorage.getItem('eng_unlocked');
        if (savedUnlocked) this.unlocked = JSON.parse(savedUnlocked);
        this.equipped = localStorage.getItem('eng_equipped') || 'a1';
    },
    purchase(id) {
        if (!this.unlocked.includes(id)) {
            this.unlocked.push(id);
            localStorage.setItem('eng_unlocked', JSON.stringify(this.unlocked));
            return true;
        }
        return false;
    },
    equip(id) {
        if (this.unlocked.includes(id)) {
            this.equipped = id;
            localStorage.setItem('eng_equipped', id);
        }
    }
};
