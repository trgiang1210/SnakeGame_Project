class Food {
  constructor(gridWidth, gridHeight) {
    this.gridWidth = gridWidth;
    this.gridHeight = gridHeight;
    this.position = { x: 0, y: 0 };
  }

  spawn(snakeSegments) {
    let newPos;
    let isOccupied = true;
    
    while (isOccupied) {
      newPos = {
        x: Math.floor(Math.random() * this.gridWidth),
        y: Math.floor(Math.random() * this.gridHeight)
      };
      
      // Check if newPos is on the snake
      isOccupied = snakeSegments.some(segment => segment.x === newPos.x && segment.y === newPos.y);
    }
    
    this.position = newPos;
  }
}

// Hỗ trợ export cho Jest Test
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Food };
}
