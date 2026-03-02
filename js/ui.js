import { ScoreSystem } from './score.js';
import { ShopSystem, avatars } from './shop.js';

export const UIManager = {
    els: {},
    init() {
        // Cache DOM elements
        this.els = {
            mainScreen: document.getElementById('mainScreen'),
            gameScreen: document.getElementById('gameScreen'),
            categoryGrid: document.getElementById('categoryGrid'),

            avatarThumbnail: document.getElementById('avatarThumbnail'),
            streakCount: document.getElementById('streakCount'),
            coinCount: document.getElementById('coinCount'),
            mainCharacter: document.getElementById('mainCharacter'),

            progressBar: document.getElementById('progressBar'),
            currentQuestionIdx: document.getElementById('currentQuestionIdx'),
            totalQuestions: document.getElementById('totalQuestions'),
            koreanText: document.getElementById('koreanText'),

            answerBox: document.getElementById('answerBox'),
            wordPiecesBox: document.getElementById('wordPiecesBox'),
            checkBtn: document.getElementById('checkBtn'),
            speakBtn: document.getElementById('speakBtn'),
            resetWordBtn: document.getElementById('resetWordBtn'),
            nextBtn: document.getElementById('nextBtn'),
            speechResult: document.getElementById('speechResult'),
            audioControls: document.getElementById('audioControls'),

            shopModal: document.getElementById('shopModal'),
            shopGrid: document.getElementById('shopGrid'),
            shopCoinCount: document.getElementById('shopCoinCount'),
            openShopBtn: document.getElementById('openShopBtn'),
            closeShopBtn: document.getElementById('closeShopBtn'),

            resultModal: document.getElementById('resultModal'),
            rewardCoins: document.getElementById('rewardCoins'),
            resultOkBtn: document.getElementById('resultOkBtn')
        };

        this.updateHeader();
        this.updateAvatar();
        this.setupShop();
    },

    updateHeader() {
        this.els.coinCount.textContent = ScoreSystem.coins;
        this.els.streakCount.textContent = ScoreSystem.streak;
    },
    updateAvatar() {
        const equipped = avatars.find(a => a.id === ShopSystem.equipped);
        if (equipped) {
            this.els.avatarThumbnail.textContent = equipped.emoji;
            this.els.mainCharacter.textContent = equipped.emoji;
        }
    },

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    },

    renderStages(categories, onClick) {
        this.els.categoryGrid.innerHTML = '';
        categories.forEach((cat, index) => {
            const stars = ScoreSystem.stageStars[cat.id] || 0;
            // The first one is always unlocked, others need sequence logic.
            // But we will pass the isLocked property from main.js when calling renderStages
            const isLocked = cat.isLocked;

            const stoneDiv = document.createElement('div');
            stoneDiv.className = `stone-container ${isLocked ? 'stone-locked' : ''}`;

            let starText = '';
            for (let i = 0; i < 5; i++) {
                starText += i < stars ? '⭐' : '★'; // filled or empty star
            }
            if (isLocked) {
                starText = '🔒 잠김';
            }

            stoneDiv.innerHTML = `
                <button class="stone-btn">${cat.icon}</button>
                <div class="stone-label">${index + 1}. ${cat.name}</div>
                <div class="stone-stars">${starText}</div>
            `;

            if (!isLocked) {
                stoneDiv.querySelector('.stone-btn').onclick = () => onClick(cat.id);
            }

            this.els.categoryGrid.appendChild(stoneDiv);
        });
    },

    updateProgress(current, total) {
        this.els.currentQuestionIdx.textContent = current;
        this.els.totalQuestions.textContent = total;
        this.els.progressBar.style.setProperty('--progress', `${(current / total) * 100}%`);
    },

    renderQuestion(qData, shuffledWords, onWordClick, mode) {
        this.els.koreanText.textContent = qData.korean;

        if (mode === 'listen_only') {
            this.els.koreanText.style.visibility = 'hidden';
            this.els.audioControls.style.display = 'block';
        } else {
            this.els.koreanText.style.visibility = 'visible';
            this.els.audioControls.style.display = 'none';
        }

        this.els.wordPiecesBox.innerHTML = '';
        this.els.answerBox.innerHTML = '<span class="placeholder">단어를 순서대로 클릭하여 문장을 완성하세요.</span>';
        this.els.answerBox.className = 'answer-box';
        this.els.speechResult.textContent = '';
        this.els.checkBtn.disabled = true;

        this.els.nextBtn.style.display = 'none';
        this.els.checkBtn.style.display = 'inline-block';
        this.els.speakBtn.style.display = 'inline-block';
        this.els.resetWordBtn.style.display = 'inline-block';

        shuffledWords.forEach((word, index) => {
            const btn = document.createElement('button');
            btn.className = 'btn-3d word-btn';
            btn.textContent = word;
            btn.dataset.index = index;
            btn.onclick = () => onWordClick(word, index);
            this.els.wordPiecesBox.appendChild(btn);
        });
    },

    updateAnswerBox(selectedWords) {
        if (selectedWords.length === 0) {
            this.els.answerBox.innerHTML = '<span class="placeholder">단어를 순서대로 클릭하여 문장을 완성하세요.</span>';
        } else {
            this.els.answerBox.innerHTML = selectedWords.map(w => `<span class="word-chunk">${w.word}</span>`).join(' ');
        }
    },

    hideWordPiece(index) {
        const btn = this.els.wordPiecesBox.querySelector(`[data-index="${index}"]`);
        if (btn) btn.classList.add('selected');
    },

    showAllWordPieces() {
        const btns = this.els.wordPiecesBox.querySelectorAll('.selected');
        btns.forEach(btn => btn.classList.remove('selected'));
        this.els.answerBox.className = 'answer-box';
        this.els.speechResult.textContent = '';
    },

    enableCheckBtn(isEnabled) {
        this.els.checkBtn.disabled = !isEnabled;
    },

    showAnswerResult(isCorrect) {
        this.els.answerBox.className = isCorrect ? 'answer-box correct' : 'answer-box wrong';
        if (!isCorrect) {
            setTimeout(() => {
                this.els.answerBox.className = 'answer-box';
            }, 500);
        }
    },

    showNextState() {
        this.els.koreanText.style.visibility = 'visible';
        this.els.audioControls.style.display = 'block';

        this.els.nextBtn.style.display = 'inline-block';
        this.els.checkBtn.style.display = 'none';
        this.els.speakBtn.style.display = 'none';
        this.els.resetWordBtn.style.display = 'none';
    },

    revealHints() {
        this.els.koreanText.style.visibility = 'visible';
        this.els.audioControls.style.display = 'block';
    },

    showSpeechFeedback(text, isGood) {
        this.els.speechResult.textContent = text;
        this.els.speechResult.style.color = isGood ? '#2ecc71' : '#e74c3c';
    },

    triggerConfetti() {
        if (window.confetti) {
            window.confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    },

    setupShop() {
        this.els.openShopBtn.onclick = () => {
            this.renderShop();
            this.els.shopModal.classList.add('show');
        };
        this.els.closeShopBtn.onclick = () => {
            this.els.shopModal.classList.remove('show');
            this.updateAvatar(); // Refresh avatar when closing
        };
        this.els.resultOkBtn.onclick = () => {
            this.els.resultModal.classList.remove('show');
            this.showScreen('mainScreen');
        };
    },

    renderShop() {
        this.els.shopCoinCount.textContent = ScoreSystem.coins;
        this.els.shopGrid.innerHTML = '';

        avatars.forEach(av => {
            const isUnlocked = ShopSystem.unlocked.includes(av.id);
            const isEquipped = ShopSystem.equipped === av.id;

            const div = document.createElement('div');
            div.className = 'shop-item';
            div.innerHTML = `
                <div class="avatar">${av.emoji}</div>
                <div class="info">
                    <strong>${av.name}</strong><br>
                    <span>${isUnlocked ? '보유중' : av.price + ' 💰'}</span>
                </div>
                <button class="btn-3d btn-buy" ${isEquipped ? 'disabled' : ''}>
                    ${isEquipped ? '장착 중' : (isUnlocked ? '장착' : '구매')}
                </button>
            `;

            const btn = div.querySelector('button');
            btn.onclick = () => {
                if (isUnlocked) {
                    ShopSystem.equip(av.id);
                    this.renderShop(); // re-render
                } else {
                    if (ScoreSystem.spendCoins(av.price)) {
                        ShopSystem.purchase(av.id);
                        ShopSystem.equip(av.id);
                        this.updateHeader();
                        this.renderShop();
                        this.triggerConfetti();
                    } else {
                        alert('코인이 부족합니다! 💰');
                    }
                }
            };

            this.els.shopGrid.appendChild(div);
        });
    },

    showStageClear(stars, reward) {
        document.getElementById('rewardCoins').textContent = reward;

        let starUI = '';
        for (let i = 0; i < 5; i++) {
            starUI += i < stars ? '⭐' : '★';
        }
        document.getElementById('resultStars').textContent = starUI;
        document.getElementById('resultText').textContent = stars >= 4 ? '훌륭합니다! 다음 스테이지가 열렸어요!' : '아쉽네요. 조금 더 연습해보세요!';

        this.els.resultModal.classList.add('show');
        if (stars >= 4) {
            this.triggerConfetti();
        }
        ScoreSystem.addCoins(reward);
        this.updateHeader();
    }
};
