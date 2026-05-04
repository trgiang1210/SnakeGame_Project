class Renderer {
  constructor(canvasId, gridWidth, gridHeight) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.gridWidth = gridWidth;
    this.gridHeight = gridHeight;
    this.cellWidth = this.canvas.width / this.gridWidth;
    this.cellHeight = this.canvas.height / this.gridHeight;
    
    // UI Elements
    this.scoreElement = document.getElementById('score');
    this.finalScoreElement = document.getElementById('finalScore');
    this.gameOverScreen = document.getElementById('gameOverScreen');
    this.startScreen = document.getElementById('startScreen');
  }

  clear() {
    this.ctx.fillStyle = '#0f172a'; // Background color matches CSS
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawSnake(snake) {
    snake.segments.forEach((segment, index) => {
      this.ctx.fillStyle = index === 0 ? '#10b981' : '#34d399'; // Head vs Body colors
      
      // Draw rounded rectangle for premium look
      this.ctx.beginPath();
      this.ctx.roundRect(
        segment.x * this.cellWidth + 1, 
        segment.y * this.cellHeight + 1, 
        this.cellWidth - 2, 
        this.cellHeight - 2, 
        4 // Border radius
      );
      this.ctx.fill();
    });
  }

  drawFood(food) {
    this.ctx.fillStyle = '#ef4444'; // Red food
    this.ctx.beginPath();
    this.ctx.roundRect(
      food.position.x * this.cellWidth + 1, 
      food.position.y * this.cellHeight + 1, 
      this.cellWidth - 2, 
      this.cellHeight - 2, 
      this.cellWidth / 2 // Circle shape
    );
    this.ctx.fill();
  }

  updateScore(score) {
    this.scoreElement.textContent = score;
  }

  showGameOver(score) {
    this.finalScoreElement.textContent = score;
    this.gameOverScreen.classList.remove('hidden');
  }

  hideGameOver() {
    this.gameOverScreen.classList.add('hidden');
  }
  
  hideStartScreen() {
    this.startScreen.classList.add('hidden');
  }
}

// Hỗ trợ export cho Jest Test
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Renderer };
}
