class Snake {
  constructor(initialLength = 3, startX = 10, startY = 10) {
    this.segments = [];
    for (let i = 0; i < initialLength; i++) {
      this.segments.push({ x: startX, y: startY + i });
    }
    // Snake moves UP initially
    this.direction = { x: 0, y: -1 };
    this.nextDirection = { x: 0, y: -1 };
  }

  setDirection(newDir) {
    // Prevent 180-degree turns
    if (this.direction.x !== 0 && newDir.x === -this.direction.x) return;
    if (this.direction.y !== 0 && newDir.y === -this.direction.y) return;
    this.nextDirection = newDir;
  }

  move() {
    this.direction = this.nextDirection;
    const head = this.segments[0];
    const newHead = {
      x: head.x + this.direction.x,
      y: head.y + this.direction.y
    };
    
    // Move segments forward
    this.segments.unshift(newHead);
    this.segments.pop();
  }

  grow() {
    // Add a dummy segment to the tail, it will be placed correctly in the next move
    const tail = this.segments[this.segments.length - 1];
    this.segments.push({ ...tail });
  }

  checkSelfCollision() {
    const head = this.segments[0];
    for (let i = 1; i < this.segments.length; i++) {
      if (head.x === this.segments[i].x && head.y === this.segments[i].y) {
        return true;
      }
    }
    return false;
  }

  checkWallCollision(gridWidth, gridHeight) {
    const head = this.segments[0];
    return head.x < 0 || head.x >= gridWidth || head.y < 0 || head.y >= gridHeight;
  }
}

// Hỗ trợ export cho Jest Test
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Snake };
}
