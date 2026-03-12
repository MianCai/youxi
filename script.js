const animals = ['<img src="1.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="2.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="3.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="4.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="5.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="6.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="7.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="mili.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="1.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="2.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="3.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="4.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="5.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="6.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="7.jpg" style="width: 100%; height: 100%; object-fit: cover;">', 
                '<img src="mili.jpg" style="width: 100%; height: 100%; object-fit: cover;">'];

class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        // 更新音效配置
        this.lastMatchSound = 0;
        this.sounds = {
            match1: document.getElementById('match1Sound'),
            match2: document.getElementById('match2Sound'),
            bg: document.getElementById('bgMusic')
        };
        
        // 统一设置所有音效的音量
        this.sounds.match1.volume = 0.3;  // 30%音量
        this.sounds.match2.volume = 0.3;  // 30%音量
        this.sounds.bg.volume = 0.2;      // 背景音乐稍微小一点
        
        this.pairsFoundElement = document.querySelector('.pairs-found');
        this.init();
        // 不要立即播放背景音乐，等待开始游戏后播放
        // this.playBackgroundMusic();
    }

    init() {
        // 打乱动物数组
        this.shuffleAnimals();
        // 创建卡片
        this.createCards();
        // 添加点击事件
        this.addEventListeners();
    }

    shuffleAnimals() {
        for (let i = animals.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [animals[i], animals[j]] = [animals[j], animals[i]];
        }
    }

    createCards() {
        const grid = document.querySelector('.grid');
        animals.forEach((animal, index) => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.index = index;
            card.dataset.animal = animal;
            this.cards.push(card);
            grid.appendChild(card);
        });
    }

    addEventListeners() {
        this.cards.forEach(card => {
            card.addEventListener('click', () => this.flipCard(card));
        });
    }

    playBackgroundMusic() {
        this.sounds.bg.play().catch(error => {
            document.addEventListener('click', () => {
                this.sounds.bg.play();
            }, { once: true });
        });
    }

    playSound(type) {
        const sound = this.sounds[type];
        sound.currentTime = 0;  // 只重置到开始位置
        sound.play();
    }

    playMatchSound() {
        // 轮流播放两个匹配音效
        const soundKey = this.lastMatchSound === 0 ? 'match1' : 'match2';
        this.lastMatchSound = this.lastMatchSound === 0 ? 1 : 0;
        this.playSound(soundKey);
    }

    flipCard(card) {
        if (this.flippedCards.length === 2) return;
        if (card.classList.contains('flipped')) return;

        // 删除翻牌音效
        card.classList.add('flipped');
        card.innerHTML = card.dataset.animal;
        this.flippedCards.push(card);

        if (this.flippedCards.length === 2) {
            setTimeout(() => this.checkMatch(), 1000);
        }
    }

    checkMatch() {
        const [firstCard, secondCard] = this.flippedCards;
        const match = firstCard.dataset.animal === secondCard.dataset.animal;

        if (match) {
            this.playMatchSound();
            
            // 计算两张卡片的中心点
            const firstRect = firstCard.getBoundingClientRect();
            const secondRect = secondCard.getBoundingClientRect();
            
            // 计算中心点
            const centerX = (firstRect.left + secondRect.left) / 2 + secondRect.width / 2;
            const centerY = (firstRect.top + secondRect.top) / 2 + secondRect.height / 2;
            
            // 为每张卡片设置跳跃目标位置
            [firstCard, secondCard].forEach(card => {
                const rect = card.getBoundingClientRect();
                const jumpX = centerX - (rect.left + rect.width / 2);
                const jumpY = centerY - (rect.top + rect.height / 2);
                
                // 设置CSS变量用于动画
                card.style.setProperty('--jumpX', `${jumpX}px`);
                card.style.setProperty('--jumpY', `${jumpY}px`);
                
                // 添加粒子效果
                this.createMatchParticles(card);
                
                card.classList.add('matched');
            });

            this.matchedPairs++;
            // 更新进度显示
            if(this.pairsFoundElement) {
                this.pairsFoundElement.textContent = this.matchedPairs;
            }

            if (this.matchedPairs === animals.length / 2) {
                // 立即暂停背景音乐
                this.sounds.bg.pause();
                this.sounds.bg.currentTime = 0;
                
                // 减少延迟时间到500ms，让通关提示更快出现
                setTimeout(() => {
                    this.showLevelComplete();
                }, 500);
            }
        } else {
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');
            firstCard.innerHTML = '';
            secondCard.innerHTML = '';
        }

        this.flippedCards = [];
    }

    // 添加新方法：创建匹配粒子效果
    createMatchParticles(card) {
        const rect = card.getBoundingClientRect();
        const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#ffffff'];
        const particleCount = 15;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // 随机颜色
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];
            
            // 随机大小
            const size = Math.random() * 8 + 4;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            
            // 设置初始位置（卡片中心）
            particle.style.left = `${rect.left + rect.width / 2}px`;
            particle.style.top = `${rect.top + rect.height / 2}px`;
            
            // 随机方向和距离
            const angle = (Math.random() * 360) * Math.PI / 180;
            const velocity = Math.random() * 100 + 50;
            const flyX = Math.cos(angle) * velocity;
            const flyY = Math.sin(angle) * velocity;
            
            // 设置动画
            particle.style.animation = `particleFly ${Math.random() * 0.6 + 0.5}s ease-out forwards`;
            particle.style.setProperty('--flyX', `${flyX}px`);
            particle.style.setProperty('--flyY', `${flyY}px`);
            
            document.body.appendChild(particle);
            
            // 动画结束后移除粒子
            particle.addEventListener('animationend', () => {
                particle.remove();
            });
        }
    }

    // 修改匹配动画时间
    showLevelComplete() {
        // 创建过关提示元素并立即显示
        const levelComplete = document.createElement('div');
        levelComplete.className = 'level-complete';
        levelComplete.innerHTML = `
            <h2>恭喜你过关啦！</h2>
            <div class="stars">⭐⭐⭐</div>
            <div class="buttons">
                <button class="replay-btn">重玩本关</button>
                <button class="next-btn">下一关 →</button>
            </div>
        `;
        document.body.appendChild(levelComplete);

        // 立即开始创建彩带效果
        this.createConfetti();

        // 添加按钮点击事件
        const replayBtn = levelComplete.querySelector('.replay-btn');
        const nextBtn = levelComplete.querySelector('.next-btn');

        replayBtn.addEventListener('click', () => {
            // 移除过关提示
            levelComplete.remove();
            // 重置游戏
            this.resetGame();
        });

        nextBtn.addEventListener('click', () => {
            // 移除过关提示
            levelComplete.remove();
            // 进入下一关
            this.nextLevel();
        });
    }

    createConfetti() {
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
        
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
                document.body.appendChild(confetti);

                // 动画结束后移除彩带元素
                confetti.addEventListener('animationend', () => {
                    confetti.remove();
                });
            }, i * 50);
        }
    }

    // 添加重置游戏方法
    resetGame() {
        // 清空网格
        const grid = document.querySelector('.grid');
        grid.innerHTML = '';
        
        // 重置游戏状态
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        
        // 重新初始化游戏
        this.init();
        this.playBackgroundMusic();
    }

    // 添加下一关方法
    nextLevel() {
        // 这里可以添加关卡进度逻辑
        alert('下一关正在开发中...');
        // 临时重置到当前关卡
        this.resetGame();
    }
}

// 修改游戏启动逻辑
document.addEventListener('DOMContentLoaded', () => {
    createBubbles();
    const startButton = document.querySelector('.start-button');
    const startScreen = document.querySelector('.start-screen');
    const gameContainer = document.querySelector('.game-container');
    
    startButton.addEventListener('click', () => {
        startScreen.style.display = 'none';
        gameContainer.classList.remove('hidden');
        gameContainer.classList.add('slide-in');
        
        // 启动游戏
        const game = new MemoryGame();
        game.playBackgroundMusic();
    });
});

function createBubbles() {
    const startScreen = document.querySelector('.start-screen');
    const bubbleCount = 15;
    
    for (let i = 0; i < bubbleCount; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        
        // 随机大小
        const size = Math.random() * 60 + 20;
        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        
        // 随机位置
        bubble.style.left = `${Math.random() * 100}%`;
        bubble.style.top = `${Math.random() * 100}%`;
        
        // 随机动画延迟
        bubble.style.animationDelay = `${Math.random() * 2}s`;
        
        startScreen.appendChild(bubble);
    }
} 