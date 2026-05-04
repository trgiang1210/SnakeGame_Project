const { Food } = require('../src/Food.js');

describe('Food Class Logic', () => {
  test('Food spawn không bao giờ đè lên thân rắn', () => {
    const gridWidth = 5;
    const gridHeight = 5;
    const food = new Food(gridWidth, gridHeight);
    
    // Giả lập rắn chiếm toàn bộ map ngoại trừ ô (0, 0)
    const snakeSegments = [];
    for (let x = 0; x < gridWidth; x++) {
      for (let y = 0; y < gridHeight; y++) {
        if (x !== 0 || y !== 0) {
          snakeSegments.push({ x, y });
        }
      }
    }

    food.spawn(snakeSegments);
    // Thức ăn bắt buộc phải sinh ra ở (0, 0) vì các ô khác đều bị rắn chiếm
    expect(food.position).toEqual({ x: 0, y: 0 });
  });
});
