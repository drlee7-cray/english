import { ScoreSystem } from './score.js';
import { ShopSystem } from './shop.js';
import { AudioSystem } from './audio.js';
import { UIManager } from './ui.js';
import { GameSystem } from './game.js';

let categories = [];

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Systems
    ScoreSystem.init();
    await ShopSystem.init();
    AudioSystem.init();
    UIManager.init();

    // Load categories data
    try {
        const response = await fetch('data/categories.json');
        categories = await response.json();
        refreshStages();
    } catch (e) {
        console.error('카테고리 목록을 불러오는 데 실패했습니다.', e);
        alert('카테고리 데이터를 불러오지 못했습니다. 서버 환경에서 실행해주세요.');
    }

    function refreshStages() {
        categories.forEach((cat, index) => {
            if (index === 0) {
                cat.isLocked = false;
            } else {
                const prevStars = ScoreSystem.stageStars[categories[index - 1].id] || 0;
                cat.isLocked = prevStars < 4;
            }
        });

        UIManager.renderStages(categories, async (categoryId) => {
            try {
                const response = await fetch(`data/${categoryId}.json`);
                const targetData = await response.json();
                const catInfo = categories.find(c => c.id === categoryId);
                UIManager.showScreen('gameScreen');
                GameSystem.startCategory(categoryId, targetData, catInfo?.baseCoin || 10);
            } catch (e) {
                console.error('스테이지 데이터를 불러오는 데 실패했습니다.', e);
                alert('해당 스테이지의 데이터를 불러오지 못했습니다.');
            }
        });
    }

    // refreshStages is invoked upon successful fetch during initialization

    // UI Button Bindings
    document.getElementById('enterAppBtn').addEventListener('click', () => {
        AudioSystem.playSFX('ready');
        document.getElementById('topBar').style.display = 'flex';
        UIManager.showScreen('mainScreen');
    });

    document.getElementById('backBtn').addEventListener('click', () => {
        UIManager.showScreen('mainScreen');
        refreshStages();
    });

    document.getElementById('resultOkBtn').addEventListener('click', () => {
        refreshStages();
    });

    document.getElementById('resetWordBtn').addEventListener('click', () => {
        GameSystem.resetWords();
    });

    document.getElementById('checkBtn').addEventListener('click', () => {
        GameSystem.checkAnswer();
    });

    document.getElementById('nextBtn').addEventListener('click', () => {
        GameSystem.nextQuestion();
    });

    document.getElementById('listenBtn').addEventListener('click', () => {
        AudioSystem.speak(GameSystem.targetSentence, 1.0);
    });

    document.getElementById('listenSlowBtn').addEventListener('click', () => {
        AudioSystem.speak(GameSystem.targetSentence, 0.5);
    });

    document.getElementById('speakBtn').addEventListener('click', () => {
        const btn = document.getElementById('speakBtn');
        btn.textContent = "🎙️ 듣는 중...";
        btn.disabled = true;

        AudioSystem.listen((transcript) => {
            GameSystem.checkSpeech(transcript);
        }, () => {
            btn.textContent = "🎤 말하기 (녹음)";
            btn.disabled = false;
        });
    });
});
