document.addEventListener('DOMContentLoaded', () => {
  const gridWidth = 20;
  const gridHeight = 20;
  
  const renderer = new Renderer('gameCanvas', gridWidth, gridHeight);
  const gameManager = new GameManager(renderer, gridWidth, gridHeight);

  // Input listener
  document.addEventListener('keydown', (e) => {
    // Prevent default scrolling for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
    }
    gameManager.handleInput(e.key);
  });

  // Buttons
  document.getElementById('startBtn').addEventListener('click', () => {
    gameManager.start();
  });

  document.getElementById('restartBtn').addEventListener('click', () => {
    gameManager.start();
  });
});
