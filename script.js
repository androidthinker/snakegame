// 获取画布和上下文
const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');

// 游戏设置
const gridSize = 20; // 网格大小
const tileCount = canvas.width / gridSize; // 网格数量

// 游戏状态
let gameRunning = false;
let gameOver = false;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;

// 蛇的初始位置和速度
let snake = [
    { x: 10, y: 10 } // 蛇头位置
];
let velocityX = 0;
let velocityY = 0;
let lastVelocityX = 0;
let lastVelocityY = 0;

// 食物位置
let food = {
    x: 5,
    y: 5
};

// 游戏循环
let gameInterval;
let gameSpeed = 200; // 游戏速度（毫秒）
let speedLevel = 3; // 默认速度级别

// 更新分数显示
function updateScores() {
    document.getElementById('score').textContent = score;
    document.getElementById('high-score').textContent = highScore;
}

// 生成随机食物位置
function generateFood() {
    // 生成随机坐标
    let newFoodX, newFoodY;
    let foodOnSnake;
    
    do {
        foodOnSnake = false;
        newFoodX = Math.floor(Math.random() * tileCount);
        newFoodY = Math.floor(Math.random() * tileCount);
        
        // 检查食物是否在蛇身上
        for (let i = 0; i < snake.length; i++) {
            if (snake[i].x === newFoodX && snake[i].y === newFoodY) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
    
    food.x = newFoodX;
    food.y = newFoodY;
}

// 绘制游戏
function drawGame() {
    // 清空画布
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制食物
    ctx.fillStyle = 'red';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
    
    // 绘制蛇
    for (let i = 0; i < snake.length; i++) {
        // 蛇头用不同颜色
        if (i === 0) {
            ctx.fillStyle = '#00FF00'; // 亮绿色蛇头
        } else {
            ctx.fillStyle = '#32CD32'; // 绿色蛇身
        }
        
        ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize - 1, gridSize - 1);
    }
    
    // 游戏结束显示
    if (gameOver) {
        ctx.fillStyle = 'white';
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2);
        ctx.font = '20px Arial';
        ctx.fillText('按空格键重新开始', canvas.width / 2, canvas.height / 2 + 40);
    }
}

// 更新游戏状态
function updateGame() {
    if (gameOver || !gameRunning) return;
    
    // 保存上一次的速度
    lastVelocityX = velocityX;
    lastVelocityY = velocityY;
    
    // 移动蛇
    const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver = true;
        return;
    }
    
    // 检查是否撞到自己
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver = true;
            return;
        }
    }
    
    // 在蛇数组前添加新头部
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        score += 10;
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('snakeHighScore', highScore);
        }
        updateScores();
        
        // 生成新食物
        generateFood();
    } else {
        // 如果没吃到食物，移除尾部
        snake.pop();
    }
}

// 游戏主循环
function gameLoop() {
    updateGame();
    drawGame();
}

// 更新游戏速度
function updateGameSpeed() {
    // 根据速度级别计算游戏速度（毫秒）
    // 速度级别越高，间隔越短，游戏越快
    // 新的计算公式，使游戏速度整体变慢
    gameSpeed = 300 - (speedLevel * 20);
    
    // 确保游戏速度不会太快
    if (gameSpeed < 100) {
        gameSpeed = 100;
    }
    
    // 如果游戏正在运行，重新设置游戏循环
    if (gameRunning) {
        clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, gameSpeed);
    }
    
    // 更新显示的速度值
    document.getElementById('speed-value').textContent = speedLevel;
}

// 开始游戏
function startGame() {
    if (gameRunning) return;
    
    if (gameOver) {
        resetGame();
    }
    
    gameRunning = true;
    gameInterval = setInterval(gameLoop, gameSpeed);
    document.getElementById('start-btn').textContent = '继续';
}

// 暂停游戏
function pauseGame() {
    if (!gameRunning || gameOver) return;
    
    gameRunning = false;
    clearInterval(gameInterval);
    
    // 在画布上显示暂停信息
    ctx.fillStyle = 'white';
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
}

// 重置游戏
function resetGame() {
    // 停止当前游戏循环
    clearInterval(gameInterval);
    
    // 重置游戏状态
    gameRunning = false;
    gameOver = false;
    score = 0;
    updateScores();
    
    // 重置蛇
    snake = [{ x: 10, y: 10 }];
    velocityX = 0;
    velocityY = 0;
    lastVelocityX = 0;
    lastVelocityY = 0;
    
    // 重置食物
    generateFood();
    
    // 更新游戏速度
    updateGameSpeed();
    
    // 重绘游戏
    drawGame();
    
    // 重置按钮文本
    document.getElementById('start-btn').textContent = '开始游戏';
}

// 键盘控制
document.addEventListener('keydown', function(event) {
    // 空格键 - 重新开始游戏
    if (event.code === 'Space') {
        if (gameOver) {
            resetGame();
            startGame();
        } else if (!gameRunning) {
            startGame();
        } else {
            pauseGame();
        }
        return;
    }
    
    // 如果游戏未运行，不处理方向键
    if (!gameRunning) return;
    
    // 防止反向移动（蛇不能直接掉头）
    switch(event.key) {
        case 'ArrowUp':
            if (lastVelocityY !== 1) { // 不允许向下时向上
                velocityX = 0;
                velocityY = -1;
            }
            break;
        case 'ArrowDown':
            if (lastVelocityY !== -1) { // 不允许向上时向下
                velocityX = 0;
                velocityY = 1;
            }
            break;
        case 'ArrowLeft':
            if (lastVelocityX !== 1) { // 不允许向右时向左
                velocityX = -1;
                velocityY = 0;
            }
            break;
        case 'ArrowRight':
            if (lastVelocityX !== -1) { // 不允许向左时向右
                velocityX = 1;
                velocityY = 0;
            }
            break;
    }
});

// 按钮事件监听
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('pause-btn').addEventListener('click', pauseGame);
document.getElementById('restart-btn').addEventListener('click', resetGame);

// 初始化游戏
function initGame() {
    updateScores();
    generateFood();
    drawGame();
}

// 速度滑块事件监听
document.getElementById('speed-slider').addEventListener('input', function() {
    speedLevel = parseInt(this.value);
    updateGameSpeed();
});

// 页面加载完成后初始化游戏
window.onload = function() {
    initGame();
    // 初始化速度滑块值
    document.getElementById('speed-slider').value = speedLevel;
    document.getElementById('speed-value').textContent = speedLevel;
};