export const AudioSystem = {
    speechSynthesis: window.speechSynthesis,
    SpeechRecognition: window.SpeechRecognition || window.webkitSpeechRecognition,
    recognition: null,
    sounds: {
        correct: new Audio('sound/correct.mp3'),
        incorrect: new Audio('sound/incorrect.mp3'),
        ready: new Audio('sound/get_ready.mp3')
    },

    init() {
        if (this.SpeechRecognition) {
            this.recognition = new this.SpeechRecognition();
            this.recognition.lang = 'en-US';
            this.recognition.interimResults = false;
        }
    },
    playSFX(type) {
        if (this.sounds[type]) {
            this.sounds[type].currentTime = 0;
            this.sounds[type].play().catch(e => console.warn('오디오 재생 권한/오류:', e));
        }
    },
    speak(text, rate = 1.0) {
        if (!this.speechSynthesis) return;
        if (this.speechSynthesis.speaking) this.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = rate;
        this.speechSynthesis.speak(utterance);
    },
    listen(callback, onEnd) {
        if (!this.recognition) {
            alert('이 브라우저는 음성 인식(STT)을 지원하지 않습니다. (크롬 등 webkit 브라우저 권장)');
            if (onEnd) onEnd();
            return;
        }
        this.recognition.start();
        this.recognition.onresult = (e) => {
            const transcript = e.results[0][0].transcript;
            callback(transcript);
        };
        this.recognition.onend = () => {
            if (onEnd) onEnd();
        };
        this.recognition.onerror = (e) => {
            console.error('음성 인식 에러: ', e.error);
            if (onEnd) onEnd();
        }
    }
};
