import { UIManager } from './ui.js';
import { ScoreSystem } from './score.js';
import { AudioSystem } from './audio.js';

export const GameSystem = {
    questions: [],
    currentIdx: 0,
    targetSentence: '',
    selectedWords: [],
    shuffledWords: [],
    categoryId: '',
    baseCoin: 10,
    currentStars: 0,
    madeMistake: false,
    currentMode: 'text_only',

    startCategory(categoryId, questionsArray, baseCoin = 10) {
        this.categoryId = categoryId;
        this.baseCoin = baseCoin;
        // Shuffle questions and pick first 5 (if there are more in the future)
        this.questions = [...questionsArray].sort(() => Math.random() - 0.5).slice(0, 5);
        this.currentIdx = 0;
        this.currentStars = 0;
        this.loadQuestion();
    },

    loadQuestion() {
        if (this.currentIdx >= this.questions.length) {
            ScoreSystem.saveStars(this.categoryId, this.currentStars);
            UIManager.showStageClear(this.currentStars, this.baseCoin * 5); // Finish category -> reward 5배
            return;
        }

        this.madeMistake = false;

        // 듣기 전용 또는 쓰기 전용 모드를 무작위로 결정
        this.currentMode = Math.random() > 0.5 ? 'listen_only' : 'text_only';

        const qData = this.questions[this.currentIdx];
        this.targetSentence = qData.english;
        this.selectedWords = [];

        // Split word: remove basic punctuation for chunking
        let words = qData.english.replace(/[?!.]/g, '').split(' ').filter(w => w.trim() !== '');
        this.shuffledWords = [...words].sort(() => Math.random() - 0.5);

        UIManager.updateProgress(this.currentIdx + 1, this.questions.length);
        UIManager.renderQuestion(qData, this.shuffledWords, (word, idx) => this.selectWord(word, idx), this.currentMode);

        // 듣기 전용 모드일 때만 문제가 나올 때 자동 재생
        if (this.currentMode === 'listen_only') {
            setTimeout(() => {
                AudioSystem.speak(this.targetSentence, 0.9);
            }, 500);
        }
    },

    selectWord(word, index) {
        this.selectedWords.push({ word, index });
        UIManager.updateAnswerBox(this.selectedWords);
        UIManager.hideWordPiece(index);

        if (this.selectedWords.length === this.shuffledWords.length) {
            UIManager.enableCheckBtn(true);
        }
    },

    resetWords() {
        this.selectedWords = [];
        UIManager.updateAnswerBox([]);
        UIManager.showAllWordPieces();
        UIManager.enableCheckBtn(false);
    },

    cleanString(str) {
        return str.toLowerCase().replace(/[.,!?'"]/g, '').replace(/\s+/g, ' ').trim();
    },

    checkAnswer() {
        const userSen = this.selectedWords.map(w => w.word).join(' ');

        if (this.cleanString(userSen) === this.cleanString(this.targetSentence)) {
            UIManager.showAnswerResult(true);
            AudioSystem.playSFX('correct'); // 정답 효과음
            ScoreSystem.addCoins(this.baseCoin); // 기본 코인 보상
            if (!this.madeMistake) {
                this.currentStars++;
            }
            UIManager.updateHeader();
            AudioSystem.speak(this.targetSentence, 1.0); // Native speed
            UIManager.triggerConfetti();

            // Show next UI state, waiting for user to click next
            UIManager.showNextState();
            return true;
        } else {
            this.madeMistake = true;
            UIManager.showAnswerResult(false);
            UIManager.revealHints(); // 틀렸을 때 숨겨진 힌트 공개
            AudioSystem.playSFX('incorrect'); // 오답 효과음
            setTimeout(() => {
                this.resetWords();
            }, 800);
            return false;
        }
    },

    checkSpeech(transcript) {
        const userT = this.cleanString(transcript);
        const targetClean = this.cleanString(this.targetSentence);

        // Speech can be slightly inaccurate, we give it a generous pass if it matches largely
        if (userT === targetClean || userT.includes(targetClean)) {
            UIManager.showSpeechFeedback("Excellent! 원어민 발음이시네요! 🎤✨", true);
            AudioSystem.playSFX('correct'); // 정답 효과음
            ScoreSystem.addCoins(Math.floor(this.baseCoin * 1.5)); // 말하기 성공 시 1.5배 보상!
            if (!this.madeMistake) {
                this.currentStars++;
            }
            UIManager.updateHeader();
            UIManager.triggerConfetti();

            // Show next UI state, waiting for user to click next
            UIManager.showNextState();
        } else {
            // this.madeMistake = true; // 음성 인식 오류로 인한 별 감점(획득 실패) 방지 설정 적용
            AudioSystem.playSFX('incorrect'); // 오답 효과음 (별 감점은 없지만 효과음은 재생)
            UIManager.showSpeechFeedback(`다시! (인식됨: ${transcript})`, false);
        }
    },

    nextQuestion() {
        this.currentIdx++;
        this.loadQuestion();
    }
};
