// 数独游戏主逻辑
class SudokuGame {
    constructor() {
        this.currentDifficulty = 'easy';
        this.board = Array(9).fill().map(() => Array(9).fill(0));
        this.solution = Array(9).fill().map(() => Array(9).fill(0));
        this.fixed = Array(9).fill().map(() => Array(9).fill(false));
        this.selectedCell = null;
        this.errors = 0;
        this.hintsLeft = 3;
        this.timer = 0;
        this.timerInterval = null;
        this.gameStarted = false;
        this.gameCompleted = false;
        
        // 初始化游戏
        this.init();
    }

    // 初始化游戏
    init() {
        this.setupEventListeners();
        this.loadHistory();
    }

    // 设置事件监听器
    setupEventListeners() {
        // 难度选择按钮
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentDifficulty = e.target.dataset.difficulty;
                this.startNewGame();
            });
        });

        // 菜单按钮
        document.getElementById('rules-btn').addEventListener('click', () => {
            this.showPage('rules-page');
        });

        document.getElementById('history-btn').addEventListener('click', () => {
            this.showPage('history-page');
            this.loadHistory();
        });

        // 返回按钮
        document.getElementById('game-back-btn').addEventListener('click', () => {
            this.confirmExitGame();
        });

        document.getElementById('rules-back-btn').addEventListener('click', () => {
            this.showPage('home-page');
        });

        document.getElementById('history-back-btn').addEventListener('click', () => {
            this.showPage('home-page');
        });

        // 游戏操作按钮
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.resetGame();
        });

        document.getElementById('hint-btn').addEventListener('click', () => {
            this.getHint();
        });

        document.getElementById('save-btn').addEventListener('click', () => {
            this.saveGame();
        });

        document.getElementById('submit-btn').addEventListener('click', () => {
            this.checkSolution();
        });

        // 数字按钮
        document.querySelectorAll('.number-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const number = parseInt(e.target.dataset.number);
                this.enterNumber(number);
            });
        });

        // 弹窗按钮
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.hideModal('complete-modal');
            this.showPage('home-page');
        });

        document.getElementById('continue-btn').addEventListener('click', () => {
            this.hideModal('complete-modal');
        });

        document.getElementById('error-close-btn').addEventListener('click', () => {
            this.hideModal('error-modal');
        });

        document.getElementById('no-hints-close-btn').addEventListener('click', () => {
            this.hideModal('no-hints-modal');
        });

        // 清空历史记录按钮
        document.getElementById('clear-history-btn').addEventListener('click', () => {
            this.clearHistory();
        });

        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (this.gameStarted && !this.gameCompleted && this.selectedCell) {
                const key = e.key;
                if (key >= '1' && key <= '9') {
                    this.enterNumber(parseInt(key));
                } else if (key === 'Backspace' || key === 'Delete') {
                    this.enterNumber(0);
                } else if (key === 'ArrowUp' || key === 'ArrowDown' || 
                           key === 'ArrowLeft' || key === 'ArrowRight') {
                    e.preventDefault();
                    this.moveSelection(key);
                }
            }
        });
    }

    // 开始新游戏
    startNewGame() {
        // 生成数独
        this.generateSudoku();
        
        // 重置游戏状态
        this.errors = 0;
        this.hintsLeft = 3;
        this.timer = 0;
        this.gameStarted = true;
        this.gameCompleted = false;
        
        // 更新UI
        this.updateGameInfo();
        this.createBoard();
        this.startTimer();
        
        // 显示游戏页面
        this.showPage('game-page');
        document.getElementById('difficulty-indicator').textContent = `难度：${this.getDifficultyText()}`;
    }

    // 生成数独
    generateSudoku() {
        // 生成完整的解决方案
        this.generateSolution();
        
        // 根据难度移除部分数字
        this.createPuzzle();
    }

    // 生成完整解决方案
    generateSolution() {
        // 清空棋盘
        this.solution = Array(9).fill().map(() => Array(9).fill(0));
        
        // 使用回溯算法填充数独
        this.solveSudoku(this.solution);
        
        // 复制解决方案到当前棋盘
        this.board = this.solution.map(row => [...row]);
    }

    // 使用回溯算法解决数独
    solveSudoku(board) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    // 尝试填入1-9
                    const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                    for (const num of numbers) {
                        if (this.isValidMove(board, row, col, num)) {
                            board[row][col] = num;
                            
                            if (this.solveSudoku(board)) {
                                return true;
                            }
                            
                            board[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    // 创建谜题（移除部分数字）
    createPuzzle() {
        // 重置固定单元格标记
        this.fixed = Array(9).fill().map(() => Array(9).fill(false));
        
        // 根据难度决定要移除的单元格数量
        let cellsToRemove;
        switch (this.currentDifficulty) {
            case 'easy':
                cellsToRemove = 40; // 保留41个数字
                break;
            case 'medium':
                cellsToRemove = 50; // 保留31个数字
                break;
            case 'hard':
                cellsToRemove = 55; // 保留26个数字
                break;
            default:
                cellsToRemove = 40;
        }
        
        // 复制解决方案到当前棋盘
        this.board = this.solution.map(row => [...row]);
        
        // 随机移除单元格
        const positions = [];
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                positions.push({ row, col });
            }
        }
        
        this.shuffleArray(positions);
        
        for (let i = 0; i < cellsToRemove; i++) {
            const { row, col } = positions[i];
            this.board[row][col] = 0;
        }
        
        // 标记固定单元格
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                this.fixed[row][col] = this.board[row][col] !== 0;
            }
        }
    }

    // 创建棋盘UI
    createBoard() {
        const boardElement = document.getElementById('sudoku-board');
        boardElement.innerHTML = '';
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                if (this.board[row][col] !== 0) {
                    cell.textContent = this.board[row][col];
                    cell.dataset.number = this.board[row][col];
                    if (this.fixed[row][col]) {
                        cell.classList.add('fixed');
                    }
                }
                
                cell.addEventListener('click', () => {
                    this.selectCell(row, col);
                });
                
                boardElement.appendChild(cell);
            }
        }
    }

    // 选择单元格 - 增强版，支持行、列和宫格高亮
    selectCell(row, col) {
        if (this.gameCompleted || this.fixed[row][col]) {
            return;
        }
        
        // 移除所有高亮效果
        this.clearHighlights();
        
        // 设置新的选中单元格
        this.selectedCell = { row, col };
        const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        cell.classList.add('selected');
        
        // 高亮同行同列
        this.highlightRowCol(row, col);
        
        // 高亮同宫格
        this.highlightBox(row, col);
    }
    
    // 清除所有高亮效果
    clearHighlights() {
        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.remove('selected', 'highlight-row-col', 'highlight-box');
        });
    }
    
    // 高亮同行同列
    highlightRowCol(row, col) {
        for (let i = 0; i < 9; i++) {
            // 高亮同行
            if (i !== col) {
                const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${i}"]`);
                if (cell && !cell.classList.contains('fixed')) {
                    cell.classList.add('highlight-row-col');
                }
            }
            
            // 高亮同列
            if (i !== row) {
                const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${col}"]`);
                if (cell && !cell.classList.contains('fixed')) {
                    cell.classList.add('highlight-row-col');
                }
            }
        }
    }
    
    // 高亮同宫格
    highlightBox(row, col) {
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        for (let r = boxRow; r < boxRow + 3; r++) {
            for (let c = boxCol; c < boxCol + 3; c++) {
                if (r !== row || c !== col) {
                    const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
                    if (cell && !cell.classList.contains('fixed') && !cell.classList.contains('highlight-row-col')) {
                        cell.classList.add('highlight-box');
                    }
                }
            }
        }
    }

    // 输入数字
    enterNumber(number) {
        if (!this.gameStarted || this.gameCompleted || !this.selectedCell) {
            return;
        }
        
        const { row, col } = this.selectedCell;
        
        // 不能修改固定单元格
        if (this.fixed[row][col]) {
            return;
        }
        
        // 更新棋盘
        this.board[row][col] = number;
        
        // 更新UI
        const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        cell.textContent = number !== 0 ? number : '';
        cell.dataset.number = number !== 0 ? number : '';
        cell.classList.remove('error', 'hint');
        
        // 检查是否有错误
        if (number !== 0 && number !== this.solution[row][col]) {
            cell.classList.add('error');
            this.errors++;
            this.updateGameInfo();
        }
        
        // 检查游戏是否完成
        this.checkCompletion();
    }

    // 移动选中单元格 - 优化版，支持循环移动
    moveSelection(direction) {
        if (!this.selectedCell) {
            this.selectCell(0, 0);
            return;
        }
        
        let { row, col } = this.selectedCell;
        
        switch (direction) {
            case 'ArrowUp':
                row = (row - 1 + 9) % 9;
                break;
            case 'ArrowDown':
                row = (row + 1) % 9;
                break;
            case 'ArrowLeft':
                col = (col - 1 + 9) % 9;
                break;
            case 'ArrowRight':
                col = (col + 1) % 9;
                break;
        }
        
        // 如果移动到固定单元格，继续移动直到找到可编辑单元格
        let attempts = 0;
        while (this.fixed[row][col] && attempts < 9) {
            switch (direction) {
                case 'ArrowUp':
                    row = (row - 1 + 9) % 9;
                    break;
                case 'ArrowDown':
                    row = (row + 1) % 9;
                    break;
                case 'ArrowLeft':
                    col = (col - 1 + 9) % 9;
                    break;
                case 'ArrowRight':
                    col = (col + 1) % 9;
                    break;
            }
            attempts++;
        }
        
        this.selectCell(row, col);
    }

    // 获取提示
    getHint() {
        if (!this.gameStarted || this.gameCompleted || this.hintsLeft <= 0) {
            this.showModal('no-hints-modal');
            return;
        }
        
        // 如果没有选中单元格，随机选择一个空白单元格
        let cell;
        if (!this.selectedCell || this.board[this.selectedCell.row][this.selectedCell.col] !== 0) {
            const emptyCells = [];
            for (let row = 0; row < 9; row++) {
                for (let col = 0; col < 9; col++) {
                    if (this.board[row][col] === 0) {
                        emptyCells.push({ row, col });
                    }
                }
            }
            
            if (emptyCells.length === 0) {
                return;
            }
            
            cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.selectCell(cell.row, cell.col);
        } else {
            cell = this.selectedCell;
        }
        
        // 填入正确数字
        const { row, col } = cell;
        this.board[row][col] = this.solution[row][col];
        
        // 更新UI
        const cellElement = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        cellElement.textContent = this.solution[row][col];
        cellElement.dataset.number = this.solution[row][col];
        cellElement.classList.add('hint');
        cellElement.classList.remove('error');
        
        // 减少提示次数
        this.hintsLeft--;
        this.updateGameInfo();
        
        // 检查游戏是否完成
        this.checkCompletion();
    }

    // 检查解决方案
    checkSolution() {
        if (!this.gameStarted || this.gameCompleted) {
            return;
        }
        
        let hasErrors = false;
        
        // 检查所有单元格
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                cell.classList.remove('error');
                
                if (this.board[row][col] !== 0 && this.board[row][col] !== this.solution[row][col]) {
                    cell.classList.add('error');
                    hasErrors = true;
                }
            }
        }
        
        if (hasErrors) {
            this.showModal('error-modal');
        } else {
            this.completeGame();
        }
    }

    // 检查游戏是否完成
    checkCompletion() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.board[row][col] === 0 || this.board[row][col] !== this.solution[row][col]) {
                    return false;
                }
            }
        }
        
        this.completeGame();
        return true;
    }

    // 完成游戏
    completeGame() {
        if (this.gameCompleted) {
            return;
        }
        
        this.gameCompleted = true;
        this.stopTimer();
        
        // 记录游戏历史
        this.saveGameHistory();
        
        // 显示完成弹窗
        document.getElementById('complete-time').textContent = this.formatTime(this.timer);
        document.getElementById('complete-difficulty').textContent = this.getDifficultyText();
        this.showModal('complete-modal');
    }

    // 重置游戏 - 增强版，清除所有高亮
    resetGame() {
        // 重置棋盘
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (!this.fixed[row][col]) {
                    this.board[row][col] = 0;
                }
            }
        }
        
        // 重置游戏状态
        this.errors = 0;
        this.hintsLeft = 3;
        this.timer = 0;
        this.gameCompleted = false;
        this.selectedCell = null;
        
        // 清除所有高亮效果
        this.clearHighlights();
        
        // 更新UI
        this.createBoard();
        this.updateGameInfo();
        this.startTimer();
    }

    // 保存游戏
    saveGame() {
        if (!this.gameStarted) {
            return;
        }
        
        const gameData = {
            difficulty: this.currentDifficulty,
            board: this.board,
            solution: this.solution,
            fixed: this.fixed,
            errors: this.errors,
            hintsLeft: this.hintsLeft,
            timer: this.timer,
            timestamp: Date.now()
        };
        
        localStorage.setItem('sudoku-saved-game', JSON.stringify(gameData));
        
        // 显示保存成功提示
        this.showToast('游戏已保存');
    }

    // 加载保存的游戏
    loadSavedGame() {
        const savedGame = localStorage.getItem('sudoku-saved-game');
        
        if (!savedGame) {
            return false;
        }
        
        try {
            const gameData = JSON.parse(savedGame);
            
            this.currentDifficulty = gameData.difficulty;
            this.board = gameData.board;
            this.solution = gameData.solution;
            this.fixed = gameData.fixed;
            this.errors = gameData.errors;
            this.hintsLeft = gameData.hintsLeft;
            this.timer = gameData.timer;
            this.gameStarted = true;
            this.gameCompleted = false;
            
            // 更新UI
            this.updateGameInfo();
            this.createBoard();
            this.startTimer();
            
            // 显示游戏页面
            this.showPage('game-page');
            document.getElementById('difficulty-indicator').textContent = `难度：${this.getDifficultyText()}`;
            
            return true;
        } catch (error) {
            console.error('加载保存的游戏失败:', error);
            return false;
        }
    }

    // 保存游戏历史
    saveGameHistory() {
        const history = JSON.parse(localStorage.getItem('sudoku-history') || '[]');
        
        history.push({
            difficulty: this.currentDifficulty,
            time: this.timer,
            completed: true,
            timestamp: Date.now()
        });
        
        // 最多保存20条历史记录
        if (history.length > 20) {
            history.shift();
        }
        
        localStorage.setItem('sudoku-history', JSON.stringify(history));
    }

    // 加载历史记录
    loadHistory() {
        const history = JSON.parse(localStorage.getItem('sudoku-history') || '[]');
        const historyList = document.getElementById('history-list');
        
        if (history.length === 0) {
            historyList.innerHTML = '<p class="no-history">暂无历史记录</p>';
            return;
        }
        
        historyList.innerHTML = '';
        
        // 按时间倒序排列
        history.sort((a, b) => b.timestamp - a.timestamp);
        
        history.forEach(record => {
            const item = document.createElement('div');
            item.classList.add('history-item');
            
            const date = new Date(record.timestamp);
            const dateStr = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
            const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
            
            item.innerHTML = `
                <div class="history-info">
                    <div class="history-difficulty">${this.getDifficultyText(record.difficulty)}</div>
                    <div class="history-time">${dateStr} ${timeStr} · ${this.formatTime(record.time)}</div>
                </div>
                <div class="history-status ${record.completed ? 'status-completed' : 'status-incomplete'}">
                    ${record.completed ? '已完成' : '未完成'}
                </div>
            `;
            
            historyList.appendChild(item);
        });
    }

    // 清空历史记录
    clearHistory() {
        if (confirm('确定要清空所有历史记录吗？')) {
            localStorage.removeItem('sudoku-history');
            this.loadHistory();
        }
    }

    // 确认退出游戏
    confirmExitGame() {
        if (this.gameStarted && !this.gameCompleted) {
            if (confirm('游戏尚未完成，确定要退出吗？')) {
                this.stopTimer();
                this.showPage('home-page');
            }
        } else {
            this.showPage('home-page');
        }
    }

    // 开始计时器
    startTimer() {
        this.stopTimer();
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimerDisplay();
        }, 1000);
    }

    // 停止计时器
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    // 更新计时器显示
    updateTimerDisplay() {
        document.getElementById('timer').textContent = `时间：${this.formatTime(this.timer)}`;
    }

    // 更新游戏信息
    updateGameInfo() {
        document.getElementById('errors').textContent = `错误：${this.errors}`;
        document.getElementById('hints').textContent = `提示：${this.hintsLeft}`;
        this.updateTimerDisplay();
    }

    // 格式化时间
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        seconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    // 获取难度文本
    getDifficultyText(difficulty = this.currentDifficulty) {
        switch (difficulty) {
            case 'easy': return '简单';
            case 'medium': return '中等';
            case 'hard': return '困难';
            default: return '简单';
        }
    }

    // 显示页面
    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(pageId).classList.add('active');
    }

    // 显示弹窗
    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    // 隐藏弹窗
    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }

    // 显示提示信息
    showToast(message) {
        // 创建提示元素
        const toast = document.createElement('div');
        toast.classList.add('toast');
        toast.textContent = message;
        
        // 添加样式
        Object.assign(toast.style, {
            position: 'fixed',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '10px 20px',
            borderRadius: '4px',
            zIndex: '10000',
            fontSize: '14px'
        });
        
        // 添加到页面
        document.body.appendChild(toast);
        
        // 2秒后移除
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 2000);
    }

    // 检查移动是否有效
    isValidMove(board, row, col, num) {
        // 检查行
        for (let x = 0; x < 9; x++) {
            if (board[row][x] === num) {
                return false;
            }
        }
        
        // 检查列
        for (let y = 0; y < 9; y++) {
            if (board[y][col] === num) {
                return false;
            }
        }
        
        // 检查3x3子网格
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (board[startRow + i][startCol + j] === num) {
                    return false;
                }
            }
        }
        
        return true;
    }

    // 随机打乱数组
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    const game = new SudokuGame();
    
    // 检查是否有保存的游戏
    const savedGameBtn = document.createElement('button');
    savedGameBtn.classList.add('btn', 'menu-btn');
    savedGameBtn.textContent = '继续游戏';
    savedGameBtn.id = 'continue-game-btn';
    savedGameBtn.addEventListener('click', () => {
        game.loadSavedGame();
    });
    
    // 如果有保存的游戏，显示继续游戏按钮
    if (localStorage.getItem('sudoku-saved-game')) {
        const menuButtons = document.querySelector('.menu-buttons');
        menuButtons.insertBefore(savedGameBtn, menuButtons.firstChild);
    }
});