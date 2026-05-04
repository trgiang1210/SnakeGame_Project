class GameManager {
  constructor(renderer, gridWidth = 20, gridHeight = 20) {
    this.renderer = renderer;
    this.gridWidth = gridWidth;
    this.gridHeight = gridHeight;
    this.fps = 10; // Ticks per second
    this.frameInterval = 1000 / this.fps;
    
    this.reset();
  }

  reset() {
    this.snake = new Snake(3, Math.floor(this.gridWidth / 2), Math.floor(this.gridHeight / 2));
    this.food = new Food(this.gridWidth, this.gridHeight);
    this.food.spawn(this.snake.segments);
    this.score = 0;
    this.isPlaying = false;
    this.isGameOver = false;
    this.lastFrameTime = 0;
    
    this.renderer.hideGameOver();
    this.renderer.updateScore(this.score);
    this.render();
  }

  start() {
    if (this.isPlaying) return;
    this.reset();
    this.isPlaying = true;
    this.renderer.hideStartScreen();
    this.lastFrameTime = performance.now();
    requestAnimationFrame((time) => this.gameLoop(time));
  }

  gameLoop(currentTime) {
    if (!this.isPlaying) return;
    
    requestAnimationFrame((time) => this.gameLoop(time));
    
    const deltaTime = currentTime - this.lastFrameTime;
    
    if (deltaTime >= this.frameInterval) {
      this.update();
      this.render();
      this.lastFrameTime = currentTime - (deltaTime % this.frameInterval);
    }
  }

  update() {
    if (this.isGameOver) return;

    this.snake.move();

    // Check Wall Collision
    if (this.snake.checkWallCollision(this.gridWidth, this.gridHeight)) {
      this.gameOver();
      return;
    }

    // Check Self Collision
    if (this.snake.checkSelfCollision()) {
      this.gameOver();
      return;
    }

    // Check Food Collision
    const head = this.snake.segments[0];
    if (head.x === this.food.position.x && head.y === this.food.position.y) {
      this.score += 10;
      this.renderer.updateScore(this.score);
      this.snake.grow();
      this.food.spawn(this.snake.segments);
      
      // Speed up slightly as game progresses
      if (this.score % 50 === 0 && this.fps < 20) {
          this.fps += 1;
          this.frameInterval = 1000 / this.fps;
      }
    }
  }

  render() {
    this.renderer.clear();
    this.renderer.drawFood(this.food);
    this.renderer.drawSnake(this.snake);
  }

  gameOver() {
    this.isGameOver = true;
    this.isPlaying = false;
    this.renderer.showGameOver(this.score);
  }

  handleInput(key) {
    if (!this.isPlaying) return;
    
    switch (key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        this.snake.setDirection({ x: 0, y: -1 });
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        this.snake.setDirection({ x: 0, y: 1 });
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.snake.setDirection({ x: -1, y: 0 });
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.snake.setDirection({ x: 1, y: 0 });
        break;
    }
  }
}

// Hỗ trợ export cho Jest Test
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { GameManager };
}
