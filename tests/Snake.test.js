const { Snake } = require('../src/Snake.js');

describe('Snake Class Core Logic', () => {
  let snake;

  beforeEach(() => {
    // Khởi tạo rắn tại tọa độ (10, 10) với độ dài 3
    snake = new Snake(3, 10, 10);
  });

  // Test 1: Khởi tạo rắn với chiều dài mặc định
  test('Khởi tạo rắn với chiều dài mặc định (3)', () => {
    expect(snake.segments.length).toBe(3);
    expect(snake.segments[0]).toEqual({ x: 10, y: 10 }); // Đầu
    expect(snake.segments[1]).toEqual({ x: 10, y: 11 }); // Thân
    expect(snake.segments[2]).toEqual({ x: 10, y: 12 }); // Đuôi
    expect(snake.direction).toEqual({ x: 0, y: -1 }); // Hướng mặc định (Lên)
  });

  // Test 2: Rắn di chuyển đúng tọa độ sau 1 tick (hàm move)
  test('Rắn di chuyển đúng tọa độ sau 1 tick', () => {
    snake.move();
    // Di chuyển lên: y giảm 1
    expect(snake.segments.length).toBe(3);
    expect(snake.segments[0]).toEqual({ x: 10, y: 9 }); // Đầu mới
    expect(snake.segments[1]).toEqual({ x: 10, y: 10 }); // Vị trí đầu cũ
    expect(snake.segments[2]).toEqual({ x: 10, y: 11 }); // Vị trí thân cũ
  });

  // Test 3: Rắn tăng độ dài chính xác khi gọi hàm grow()
  test('Rắn tăng độ dài chính xác khi gọi hàm grow()', () => {
    snake.grow();
    expect(snake.segments.length).toBe(4);
    // Vị trí mọc thêm phải nằm ở đuôi hiện tại, sẽ được cập nhật đúng vị trí sau khi move
    expect(snake.segments[3]).toEqual({ x: 10, y: 12 });
  });

  // Test 4: Bắt chính xác lỗi va chạm tường và va chạm thân
  test('Phát hiện va chạm tường (Wall Collision)', () => {
    const gridWidth = 20;
    const gridHeight = 20;
    
    expect(snake.checkWallCollision(gridWidth, gridHeight)).toBe(false);

    // Di chuyển ra ngoài biên trái
    snake.segments[0] = { x: -1, y: 10 };
    expect(snake.checkWallCollision(gridWidth, gridHeight)).toBe(true);

    // Di chuyển ra ngoài biên phải
    snake.segments[0] = { x: 20, y: 10 };
    expect(snake.checkWallCollision(gridWidth, gridHeight)).toBe(true);
  });

  test('Phát hiện va chạm thân (Self Collision)', () => {
    expect(snake.checkSelfCollision()).toBe(false);

    // Cố ý bẻ gập thân (không thể xảy ra trong game thật do chặn phím, nhưng test cơ chế)
    snake.segments.push({ x: 10, y: 10 }); // Đuôi chạm đầu
    expect(snake.checkSelfCollision()).toBe(true);
  });

  // Test 5: Logic ngăn chặn phím bấm ngược chiều hoạt động đúng
  test('Logic ngăn chặn bấm phím ngược chiều', () => {
    // Đang đi LÊN {x:0, y:-1}
    snake.setDirection({ x: 0, y: 1 }); // Cố gắng đi XUỐNG
    expect(snake.nextDirection).toEqual({ x: 0, y: -1 }); // Không đổi hướng

    // Rẽ TRÁI (Hợp lệ)
    snake.setDirection({ x: -1, y: 0 });
    expect(snake.nextDirection).toEqual({ x: -1, y: 0 }); // Đã đổi hướng
    
    // Áp dụng hướng
    snake.move();
    
    // Bây giờ đang đi TRÁI {x:-1, y:0}
    snake.setDirection({ x: 1, y: 0 }); // Cố gắng đi PHẢI
    expect(snake.nextDirection).toEqual({ x: -1, y: 0 }); // Không đổi hướng
  });
});
