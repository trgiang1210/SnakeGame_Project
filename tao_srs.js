const {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
    ShadingType, VerticalAlign, PageNumber, LevelFormat, TableOfContents,
    PageBreak
} = require('docx');
const fs = require('fs');

// ─── COLOR PALETTE ───────────────────────────────────────────────────────────
const C = {
    darkBlue: "1F3864",
    midBlue: "2E75B6",
    lightBlue: "D6E4F0",
    headerBg: "1F3864",
    rowAlt: "EBF3FB",
    white: "FFFFFF",
    black: "000000",
    gray: "595959",
    lightGray: "F2F2F2",
    green: "1E6B3C",
    greenBg: "E2EFDA",
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };
const noBorder = { style: BorderStyle.NIL };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

function cell(text, opts = {}) {
    const {
        bold = false, bg = C.white, color = C.black,
        w = 4680, italic = false, align = AlignmentType.LEFT,
        vAlign = VerticalAlign.CENTER, size = 20,
    } = opts;
    return new TableCell({
        borders,
        width: { size: w, type: WidthType.DXA },
        shading: { fill: bg, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 140, right: 140 },
        verticalAlign: vAlign,
        children: [new Paragraph({
            alignment: align,
            children: [new TextRun({ text, bold, color, italics: italic, size, font: "Arial" })]
        })]
    });
}

function hCell(text, w = 4680) {
    return cell(text, { bold: true, bg: C.headerBg, color: C.white, w, size: 20 });
}

function p(text, opts = {}) {
    const {
        bold = false, size = 22, color = C.black, italic = false,
        spaceBefore = 0, spaceAfter = 120, align = AlignmentType.LEFT,
    } = opts;
    return new Paragraph({
        alignment: align,
        spacing: { before: spaceBefore, after: spaceAfter },
        children: [new TextRun({ text, bold, size, color, italics: italic, font: "Arial" })]
    });
}

function h1(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 320, after: 200 },
        children: [new TextRun({ text, bold: true, size: 32, font: "Arial", color: C.darkBlue })]
    });
}

function h2(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 160 },
        children: [new TextRun({ text, bold: true, size: 26, font: "Arial", color: C.midBlue })]
    });
}

function h3(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 180, after: 120 },
        children: [new TextRun({ text, bold: true, size: 23, font: "Arial", color: C.gray })]
    });
}

function bullet(text) {
    return new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 80 },
        children: [new TextRun({ text, size: 22, font: "Arial" })]
    });
}

function numbered(text) {
    return new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        spacing: { after: 80 },
        children: [new TextRun({ text, size: 22, font: "Arial" })]
    });
}

function spacer(pts = 120) {
    return new Paragraph({ spacing: { after: pts }, children: [] });
}

function pageBreak() {
    return new Paragraph({ children: [new PageBreak()] });
}

function divider() {
    return new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.midBlue, space: 1 } },
        spacing: { after: 160 },
        children: []
    });
}

// ─── 2-col info table (no outer border) ──────────────────────────────────────
function infoTable(rows) {
    return new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [3000, 6360],
        rows: rows.map(([label, value], i) => new TableRow({
            children: [
                new TableCell({
                    borders,
                    width: { size: 3000, type: WidthType.DXA },
                    shading: { fill: i % 2 === 0 ? C.lightBlue : C.white, type: ShadingType.CLEAR },
                    margins: { top: 80, bottom: 80, left: 140, right: 140 },
                    children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, size: 20, font: "Arial" })] })]
                }),
                new TableCell({
                    borders,
                    width: { size: 6360, type: WidthType.DXA },
                    shading: { fill: i % 2 === 0 ? C.white : C.lightGray, type: ShadingType.CLEAR },
                    margins: { top: 80, bottom: 80, left: 140, right: 140 },
                    children: [new Paragraph({ children: [new TextRun({ text: value, size: 20, font: "Arial" })] })]
                }),
            ]
        }))
    });
}

// ─── generic multi-col table ──────────────────────────────────────────────────
function buildTable(headers, rows, colWidths) {
    const total = colWidths.reduce((a, b) => a + b, 0);
    return new Table({
        width: { size: total, type: WidthType.DXA },
        columnWidths: colWidths,
        rows: [
            new TableRow({
                tableHeader: true,
                children: headers.map((h, i) => hCell(h, colWidths[i]))
            }),
            ...rows.map((row, ri) => new TableRow({
                children: row.map((val, ci) => cell(val, {
                    w: colWidths[ci],
                    bg: ri % 2 === 0 ? C.white : C.rowAlt
                }))
            }))
        ]
    });
}

// ─── Use-case table ──────────────────────────────────────────────────────────
function useCaseTable(fields) {
    return new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2520, 6840],
        rows: fields.map(([label, value], i) => new TableRow({
            children: [
                new TableCell({
                    borders,
                    width: { size: 2520, type: WidthType.DXA },
                    shading: { fill: C.lightBlue, type: ShadingType.CLEAR },
                    margins: { top: 80, bottom: 80, left: 140, right: 140 },
                    children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, size: 20, font: "Arial" })] })]
                }),
                new TableCell({
                    borders,
                    width: { size: 6840, type: WidthType.DXA },
                    shading: { fill: i % 2 === 0 ? C.white : C.lightGray, type: ShadingType.CLEAR },
                    margins: { top: 80, bottom: 80, left: 140, right: 140 },
                    children: [new Paragraph({ children: [new TextRun({ text: value, size: 20, font: "Arial" })] })]
                }),
            ]
        }))
    });
}

// ─── DOCUMENT ────────────────────────────────────────────────────────────────
const doc = new Document({
    numbering: {
        config: [
            {
                reference: "bullets",
                levels: [{
                    level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
                    style: { paragraph: { indent: { left: 720, hanging: 360 } } }
                }]
            },
            {
                reference: "numbers",
                levels: [{
                    level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
                    style: { paragraph: { indent: { left: 720, hanging: 360 } } }
                }]
            },
        ]
    },
    styles: {
        default: { document: { run: { font: "Arial", size: 22, color: C.black } } },
        paragraphStyles: [
            {
                id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
                run: { size: 32, bold: true, font: "Arial", color: C.darkBlue },
                paragraph: { spacing: { before: 320, after: 200 }, outlineLevel: 0 }
            },
            {
                id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
                run: { size: 26, bold: true, font: "Arial", color: C.midBlue },
                paragraph: { spacing: { before: 240, after: 160 }, outlineLevel: 1 }
            },
            {
                id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
                run: { size: 23, bold: true, font: "Arial", color: C.gray },
                paragraph: { spacing: { before: 180, after: 120 }, outlineLevel: 2 }
            },
        ]
    },
    sections: [{
        properties: {
            page: {
                size: { width: 12240, height: 15840 },
                margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 }
            }
        },
        headers: {
            default: new Header({
                children: [
                    new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.midBlue, space: 1 } },
                        spacing: { after: 80 },
                        children: [
                            new TextRun({ text: "SRS - Snake Game (Web)     |     Version 1.0     |     IEEE 830-1998", size: 16, color: C.gray, font: "Arial" })
                        ]
                    })
                ]
            })
        },
        footers: {
            default: new Footer({
                children: [
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.midBlue, space: 1 } },
                        spacing: { before: 80 },
                        children: [
                            new TextRun({ text: "Snake Game Project  |  Confidential  |  Page ", size: 16, color: C.gray, font: "Arial" }),
                            new TextRun({ children: [PageNumber.CURRENT], size: 16, color: C.gray, font: "Arial" }),
                            new TextRun({ text: " of ", size: 16, color: C.gray, font: "Arial" }),
                            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: C.gray, font: "Arial" }),
                        ]
                    })
                ]
            })
        },
        children: [

            // ══════════════════════════════════════════════════
            //  COVER PAGE
            // ══════════════════════════════════════════════════
            spacer(480),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 80 },
                children: [new TextRun({ text: "SOFTWARE REQUIREMENTS SPECIFICATION", bold: true, size: 52, font: "Arial", color: C.darkBlue })]
            }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 80 },
                children: [new TextRun({ text: "Snake Game", bold: true, size: 44, font: "Arial", color: C.midBlue })]
            }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 },
                children: [new TextRun({ text: "Web-Based Browser Game Using HTML5 Canvas & OOP JavaScript", size: 24, font: "Arial", color: C.gray, italics: true })]
            }),
            divider(),
            spacer(80),
            infoTable([
                ["Document Version", "1.0"],
                ["Standard", "IEEE 830-1998"],
                ["Date", "April 2026"],
                ["Status", "Draft"],
                ["Project Category", "Entertainment / Web Application"],
                ["Technology Stack", "HTML5, CSS3, JavaScript (ES6 OOP), Jest"],
            ]),
            spacer(200),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 0 },
                children: [new TextRun({ text: "This document describes the functional and non-functional requirements for the Snake Game web project,", size: 18, font: "Arial", color: C.gray, italics: true })]
            }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 0 },
                children: [new TextRun({ text: "including unit test specifications validated with the Jest testing framework.", size: 18, font: "Arial", color: C.gray, italics: true })]
            }),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  REVISION HISTORY
            // ══════════════════════════════════════════════════
            h1("Revision History"),
            buildTable(
                ["Version", "Date", "Author", "Description"],
                [["1.0", "April 2026", "[Developer Name]", "Initial draft — full game feature set and unit test specification"]],
                [1200, 1800, 2160, 4200]
            ),
            spacer(),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  TABLE OF CONTENTS
            // ══════════════════════════════════════════════════
            h1("Table of Contents"),
            new TableOfContents("Table of Contents", {
                hyperlink: true,
                headingStyleRange: "1-3",
            }),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  SECTION 1 – INTRODUCTION
            // ══════════════════════════════════════════════════
            h1("1. Introduction"),

            h2("1.1 Purpose"),
            p("This Software Requirements Specification (SRS) describes the functional and non-functional requirements for the Snake Game — a web-based browser game developed as a coursework project. The document follows the IEEE 830-1998 standard and serves as the formal specification for both the game implementation and its accompanying unit test suite. It defines the complete agreed scope of the project. Any feature not described in this document is considered out of scope."),
            spacer(),

            h2("1.2 Project Scope"),
            p("The Snake Game is a standalone browser-based game with the following core features:"),
            bullet("The player can start and restart a game session via on-screen buttons."),
            bullet("The player controls the snake using keyboard arrow keys or WASD keys."),
            bullet("The snake grows and the player earns points each time the snake eats a food item."),
            bullet("The game ends when the snake collides with a wall or with its own body."),
            bullet("Game speed progressively increases as the player accumulates points."),
            spacer(80),
            p("Out of scope for this version: multiplayer, leaderboard persistence, sound effects, mobile touch controls, and backend/server components.", { italic: true }),
            spacer(),

            h2("1.3 Definitions"),
            buildTable(
                ["Term", "Meaning"],
                [
                    ["SRS", "Software Requirements Specification — a document describing what a system must do"],
                    ["FR", "Functional Requirement — a specific feature the game must have"],
                    ["NFR", "Non-Functional Requirement — a quality attribute such as performance or usability"],
                    ["HTML5", "HyperText Markup Language version 5 — the standard markup language for web pages"],
                    ["Canvas", "An HTML5 element used for drawing 2D graphics programmatically via JavaScript"],
                    ["OOP", "Object-Oriented Programming — a coding style using classes and objects"],
                    ["Game Loop", "A repeating cycle that updates game state and redraws the screen at a fixed rate"],
                    ["FPS", "Frames Per Second — how many times the game updates and redraws per second"],
                    ["Grid", "The 20×20 logical coordinate system the game uses for snake and food positions"],
                    ["Tick", "One cycle of the game loop — the snake moves one cell per tick"],
                    ["Jest", "A JavaScript testing framework used to run automated unit tests"],
                    ["Collision", "An event where the snake head overlaps a wall boundary or its own body segment"],
                    ["Segment", "One unit of the snake's body, occupying one cell on the grid"],
                ],
                [2200, 7160]
            ),
            spacer(),

            h2("1.4 References"),
            bullet("IEEE Std 830-1998: Recommended Practice for Software Requirements Specifications"),
            bullet("MDN Web Docs: HTML5 Canvas API — https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API"),
            bullet("Jest Documentation — https://jestjs.io/docs/getting-started"),
            bullet("ECMAScript 2015 (ES6) Class Specification"),
            spacer(),

            h2("1.5 Overview"),
            p("This document is organized as follows:"),
            bullet("Section 2 — Overall description: what the game does, who plays it, and its main constraints."),
            bullet("Section 3 — Functional requirements: 3 use cases described with standardized tables and diagrams."),
            bullet("Section 4 — Non-functional requirements: performance, usability, reliability, and maintainability."),
            bullet("Section 5 — External interface requirements: UI layout, software environment, and controls."),
            bullet("Section 6 — Use case summary table."),
            bullet("Section 7 — Project scope, constraints, and limitations."),
            bullet("Appendix A — Glossary of all technical terms."),
            bullet("Appendix B — Document approval and legal agreement."),
            spacer(),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  SECTION 2 – OVERALL DESCRIPTION
            // ══════════════════════════════════════════════════
            h1("2. Overall Description"),

            h2("2.1 Product Perspective"),
            p("The Snake Game is a fully standalone, client-side web application. It requires no backend server, no database, and no external API integrations. The entire game runs inside a modern web browser using HTML5, CSS3, and JavaScript. It does not replace any existing system and has no connection to external services."),
            spacer(),

            h2("2.2 Product Functions"),
            p("The three main functions of the game are:"),
            buildTable(
                ["ID", "Function", "Description"],
                [
                    ["FR-001", "Start / Restart Game", "The player starts a new game session via a button. The game can also be restarted after Game Over."],
                    ["FR-002", "Control Snake Direction", "The player uses keyboard inputs (arrow keys or WASD) to change the snake's moving direction in real time."],
                    ["FR-003", "Eat Food & Score Points", "The snake collects food items that appear randomly on the grid. Each item adds 10 points and grows the snake by one segment. Speed increases every 50 points."],
                ],
                [1200, 2800, 5360]
            ),
            spacer(),

            h2("2.3 Users of the System"),

            h3("2.3.1 Player"),
            p("A Player is any person who opens the game in a browser and interacts with it via keyboard."),
            infoTable([
                ["Technical level", "Basic — can use a web browser and a keyboard"],
                ["Main actions", "Start game, control snake direction, earn points, restart after Game Over"],
                ["Access level", "Standard — full interaction with the game interface"],
                ["Input method", "Arrow keys (Up/Down/Left/Right) or WASD keys on a physical keyboard"],
            ]),
            spacer(),

            h3("2.3.2 Developer / Tester"),
            p("A Developer is the person who builds, tests, and maintains the game source code."),
            infoTable([
                ["Technical level", "Advanced — comfortable with JavaScript ES6, HTML5, and the Jest framework"],
                ["Main actions", "Write source code, run unit tests with Jest, debug game logic"],
                ["Access level", "Full — access to all source files, test files, and configuration"],
                ["Test method", "npm test (Jest with Babel transpilation)"],
            ]),
            spacer(),

            h2("2.4 Operating Environment"),
            bullet("Web browsers: Google Chrome, Mozilla Firefox, Microsoft Edge (latest version)."),
            bullet("Devices: desktop and laptop computers with a physical keyboard."),
            bullet("No internet connection required after the files are loaded locally."),
            bullet("No server required — the game runs entirely in the browser from local files."),
            bullet("Node.js (v14 or higher) required only to run unit tests via Jest."),
            spacer(),

            h2("2.5 Constraints"),
            bullet("The game runs entirely in the browser — no data is stored between sessions."),
            bullet("Touch/swipe controls for mobile devices are not supported in this version."),
            bullet("The game uses a fixed canvas size of 400×400 pixels on a 20×20 grid."),
            bullet("The maximum speed cap is 20 FPS (ticks per second)."),
            spacer(),

            h2("2.6 Assumptions and Dependencies"),

            h3("2.6.1 Assumptions"),
            bullet("The player uses a physical keyboard — no on-screen controls are provided."),
            bullet("The browser supports the HTML5 Canvas API and ES6 JavaScript classes."),
            bullet("The browser supports requestAnimationFrame for the game loop."),
            bullet("All 5 source files (Snake.js, Food.js, GameManager.js, Renderer.js, main.js) are loaded via index.html."),
            spacer(80),

            h3("2.6.2 Dependencies"),
            bullet("Node.js and npm — required to install Jest for running unit tests."),
            bullet("Jest (^29.7.0) — JavaScript testing framework."),
            bullet("@babel/core and @babel/preset-env — required to transpile ES6 modules for Jest."),
            spacer(),

            h2("2.7 User Needs"),
            buildTable(
                ["User Need", "Why It Matters", "How the Game Handles It"],
                [
                    ["Clear game start", "The player needs to know when and how to begin.", "A Start Screen overlay shows instructions and a Start button before the game begins."],
                    ["Responsive controls", "Input lag makes the game frustrating and unplayable.", "Direction changes are applied on the next tick via nextDirection buffer to prevent 180° reversal bugs."],
                    ["Visible score feedback", "The player needs to track their progress.", "The score is displayed in real time above the canvas; the final score is shown on the Game Over screen."],
                    ["Fair collision detection", "Inaccurate collisions feel unfair and break trust.", "Wall and self-collision are checked every tick after movement, using precise grid coordinates."],
                    ["Progressive challenge", "A constant speed becomes boring after a short time.", "Game speed increases by 1 FPS for every 50 points scored, up to a cap of 20 FPS."],
                ],
                [2200, 2800, 4360]
            ),
            spacer(),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  SECTION 3 – FUNCTIONAL REQUIREMENTS
            // ══════════════════════════════════════════════════
            h1("3. Specific Functional Requirements"),
            p("This section describes each feature of the game using a standardized use case table. Each use case has the same structure to ensure consistency and ease of review."),
            spacer(),

            h2("3.1 FR-001 — Start / Restart Game"),
            useCaseTable([
                ["Use Case Name", "Start / Restart Game"],
                ["Use Case ID", "FR-001"],
                ["XRef", "Section 2.2 — Product Functions | Section 2.3.1 — Player"],
                ["Actor", "Player"],
                ["Trigger", "The player clicks the 'Start Game' button on the Start Screen, or clicks 'Play Again' on the Game Over screen."],
                ["Precondition", "The game page is open in a supported browser. All 5 source JavaScript files are loaded."],
                ["Basic Path", "1. The player opens index.html in a browser.\n2. The Start Screen overlay is shown with the title 'Snake Game' and a 'Start Game' button.\n3. The player clicks 'Start Game'.\n4. The system calls GameManager.start() which calls reset(): snake is re-initialized at center (10,10) with length 3, moving UP; food is spawned at a random free cell; score is reset to 0; FPS is reset to 10.\n5. The Start Screen overlay is hidden.\n6. The game loop begins via requestAnimationFrame."],
                ["Alternative Paths", "If the player is on the Game Over screen and clicks 'Play Again', the same reset() sequence runs and a fresh game begins immediately."],
                ["Postcondition", "The game is running: the snake is moving, food is visible on the canvas, and the score counter shows 0."],
                ["Exception Paths", "If the player refreshes the browser at any time, the page reloads and the Start Screen is shown again. All progress is lost."],
                ["Other", "The game cannot be paused in this version. There is no pause button."],
            ]),
            spacer(),

            h2("3.2 FR-002 — Control Snake Direction"),
            useCaseTable([
                ["Use Case Name", "Control Snake Direction"],
                ["Use Case ID", "FR-002"],
                ["XRef", "Section 2.2 — Product Functions | Section 2.7 — User Needs (Responsive controls)"],
                ["Actor", "Player"],
                ["Trigger", "The player presses one of the following keys: ArrowUp, ArrowDown, ArrowLeft, ArrowRight, W, A, S, D."],
                ["Precondition", "A game session is currently active (isPlaying === true)."],
                ["Basic Path", "1. The player presses a valid direction key.\n2. The keydown event is captured in main.js and passed to GameManager.handleInput(key).\n3. handleInput() maps the key to a direction vector and calls Snake.setDirection().\n4. setDirection() validates the direction: if the new direction is the exact opposite of the current direction (180° reversal), the input is silently ignored.\n5. If valid, nextDirection is updated.\n6. On the next game tick, Snake.move() applies nextDirection as the new direction before computing the new head position."],
                ["Alternative Paths", "If the player presses an invalid or unrecognized key, the input is silently ignored. If the game is not active (isPlaying === false), all key inputs are ignored."],
                ["Postcondition", "The snake changes direction on the following tick. The previous direction is discarded."],
                ["Exception Paths", "Arrow keys also scroll the browser page by default. The game calls e.preventDefault() on arrow key events to suppress this behavior."],
                ["Other", "Only one direction change is buffered per tick (nextDirection). If the player presses two keys rapidly between ticks, only the last valid input before the tick fires is applied."],
            ]),
            spacer(),

            h2("3.3 FR-003 — Eat Food & Score Points"),
            useCaseTable([
                ["Use Case Name", "Eat Food & Score Points"],
                ["Use Case ID", "FR-003"],
                ["XRef", "Section 2.2 — Product Functions | Section 2.7 — User Needs (Score feedback, Progressive challenge)"],
                ["Actor", "Player (indirectly — triggered by the snake's movement)"],
                ["Trigger", "The snake's head moves onto the same grid cell as the food item."],
                ["Precondition", "A game session is active. A food item exists on the grid at a position not occupied by the snake."],
                ["Basic Path", "1. On each tick, GameManager.update() calls Snake.move(), which advances the head by one cell.\n2. The system checks: if (head.x === food.position.x && head.y === food.position.y).\n3. If the check is true:\n   a. Score is increased by 10 points.\n   b. Renderer.updateScore() updates the score display.\n   c. Snake.grow() duplicates the tail segment; the snake is now one cell longer.\n   d. Food.spawn() generates a new random position not occupied by any snake segment.\n   e. If score is a multiple of 50 and FPS < 20, FPS is incremented by 1 and frameInterval is recalculated.\n4. If the check is false, no action is taken and the tail segment is removed as usual."],
                ["Alternative Paths", "If every grid cell is occupied by the snake (edge case — requires score ~3990), Food.spawn() loops until a free cell is found. The game does not crash, but the loop may take longer."],
                ["Postcondition", "The snake is one segment longer. The score display shows the updated score. A new food item is visible on the canvas at a different location."],
                ["Exception Paths", "None. Food is always replaced immediately after being eaten."],
                ["Other", "If the snake collides with a wall or its own body on the same tick that it would eat food, the collision takes priority and the game ends without awarding points."],
            ]),
            spacer(),

            h2("3.4 Use Case Diagram"),
            p("The diagram below shows how the three use cases relate to the Player actor and to each other."),
            spacer(80),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 80 },
                children: [new TextRun({ text: "{ Hình 3.4 — Use Case Diagram: Snake Game (FR-001, FR-002, FR-003) }", size: 22, font: "Arial", color: C.gray, italics: true })]
            }),
            spacer(80),
            p("Key relationships:"),
            bullet("FR-002 (Control Snake) and FR-003 (Eat Food) both require FR-001 (Start Game) to have been executed first."),
            bullet("FR-003 is triggered automatically by the game loop — the player does not directly invoke it."),
            bullet("FR-002 and FR-003 run concurrently during an active game session."),
            spacer(),

            h2("3.5 Activity Diagrams"),

            h3("3.5.1 Game Start Flow"),
            p("This diagram shows the sequence from opening the browser to the game running: loading scripts, showing the Start Screen, clicking Start, resetting state, and beginning the game loop."),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 80 },
                children: [new TextRun({ text: "{ Hình 3.5.1 — Activity Diagram: Start / Restart Game (FR-001) }", size: 22, font: "Arial", color: C.gray, italics: true })]
            }),
            spacer(),

            h3("3.5.2 Game Loop Flow"),
            p("This diagram covers the main game loop: each tick calls update() and render(). update() moves the snake, then checks for wall collision, self collision, and food collision in that order. The game ends on any collision; food collection triggers grow() and spawn()."),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 80 },
                children: [new TextRun({ text: "{ Hình 3.5.2 — Activity Diagram: Game Loop — Move, Collide, Eat (FR-002, FR-003) }", size: 22, font: "Arial", color: C.gray, italics: true })]
            }),
            spacer(),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  SECTION 4 – NON-FUNCTIONAL REQUIREMENTS
            // ══════════════════════════════════════════════════
            h1("4. Non-Functional Requirements"),

            h2("4.1 Performance"),
            bullet("The game loop must run at a stable starting rate of 10 ticks per second (100ms per tick)."),
            bullet("All page assets (HTML, CSS, JS) must load in under 2 seconds on a local file system."),
            bullet("The game must reach a maximum speed of 20 FPS without frame drops or visual stutter on hardware released after 2018."),
            bullet("The canvas must be redrawn fully every tick without visible flickering."),
            spacer(),

            h2("4.2 Usability"),
            bullet("The controls must respond within one game tick (max 100ms at default speed)."),
            bullet("The score must be visible at all times during gameplay without covering the canvas."),
            bullet("The Start Screen must clearly display the control scheme (arrow keys / WASD) before the game begins."),
            bullet("The Game Over screen must show the final score and provide a clearly labeled restart button."),
            bullet("The snake head must be visually distinct from the body (different shade of green)."),
            spacer(),

            h2("4.3 Reliability"),
            bullet("The collision detection must be 100% accurate — no false positives (game ending when no collision occurred) and no false negatives (game continuing after a real collision)."),
            bullet("Food must never spawn on a cell occupied by the snake — verified by the Food.spawn() unit test."),
            bullet("The 180° direction reversal prevention must be enforced at all times — the snake must never fold back on itself as a result of user input."),
            bullet("The game state must be fully reset every time start() is called — no state from a previous session must persist."),
            spacer(),

            h2("4.4 Maintainability"),
            bullet("The codebase must follow an OOP architecture with one class per file: Snake.js, Food.js, GameManager.js, Renderer.js."),
            bullet("Each class must expose module.exports for Jest compatibility, guarded by typeof module !== 'undefined'."),
            bullet("Unit tests must cover all core game logic methods in Snake and Food classes."),
            bullet("The project must include a babel.config.cjs file to support ES6 transpilation for Jest."),
            bullet("All source files must be organized under a src/ folder; all test files under tests/."),
            spacer(),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  SECTION 5 – EXTERNAL INTERFACE REQUIREMENTS
            // ══════════════════════════════════════════════════
            h1("5. External Interface Requirements"),

            h2("5.1 User Interface"),
            p("The game runs entirely in the browser. The interface consists of a centered game container with a canvas and overlay screens. There is no navigation menu, login screen, or multi-page flow."),
            spacer(80),

            h3("5.1.1 Start Screen"),
            p("Displayed on page load. Contains: game title ('Snake Game'), a control hint ('Use Arrow Keys to move'), and a 'Start Game' button. The canvas is visible but inactive behind the overlay."),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 80 },
                children: [new TextRun({ text: "{ Hình 5.1.1 — Wireframe: Start Screen }", size: 22, font: "Arial", color: C.gray, italics: true })]
            }),
            spacer(80),

            h3("5.1.2 Game Screen"),
            p("Displayed while a game session is active. Contains: a score display bar above the canvas showing 'Score: [number]', and the game canvas (400×400px) with the snake rendered as rounded green rectangles and food as a red rounded shape."),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 80 },
                children: [new TextRun({ text: "{ Hình 5.1.2 — Wireframe: Game Screen (Active Play) }", size: 22, font: "Arial", color: C.gray, italics: true })]
            }),
            spacer(80),

            h3("5.1.3 Game Over Screen"),
            p("Displayed when the game ends. An overlay appears on top of the canvas with: 'Game Over' title, 'Final Score: [number]', and a 'Play Again' button. The canvas remains visible in the background."),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 80 },
                children: [new TextRun({ text: "{ Hình 5.1.3 — Wireframe: Game Over Screen }", size: 22, font: "Arial", color: C.gray, italics: true })]
            }),
            spacer(),

            h2("5.2 Software Interfaces"),
            buildTable(
                ["Interface / API", "Purpose", "Connection Type"],
                [
                    ["HTML5 Canvas API (2D)", "Render the snake, food, and background on each game tick", "Browser built-in — no external dependency"],
                    ["requestAnimationFrame (rAF)", "Drive the game loop with delta-time calculation for smooth updates", "Browser built-in — no external dependency"],
                    ["Jest (^29.7.0)", "Run automated unit tests for Snake and Food class logic", "Local npm package — requires Node.js"],
                    ["@babel/preset-env (^7.23.0)", "Transpile ES6 class syntax so Jest can require() the source files", "Local npm package — configured in babel.config.cjs"],
                ],
                [2600, 3760, 3000]
            ),
            spacer(),

            h2("5.3 Hardware Interfaces"),
            p("No special hardware is required. The game runs on any device with a modern browser and a physical keyboard. A mouse is not used during gameplay — only for clicking the Start/Restart buttons."),
            spacer(),

            h2("5.4 Communication Interfaces"),
            p("None. The game is entirely client-side. No network requests are made during gameplay. No WebSocket, REST API, or any network protocol is used. The game can be played fully offline."),
            spacer(),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  SECTION 6 – USE CASE SUMMARY
            // ══════════════════════════════════════════════════
            h1("6. Use Case Summary"),
            buildTable(
                ["ID", "Use Case Name", "Actor", "Short Description"],
                [
                    ["FR-001", "Start / Restart Game", "Player", "Player clicks Start or Play Again to begin a fresh game session."],
                    ["FR-002", "Control Snake Direction", "Player", "Player uses keyboard to change the snake's direction each tick."],
                    ["FR-003", "Eat Food & Score Points", "Player (via snake)", "Snake head reaches food cell — score increases, snake grows, speed may increase."],
                ],
                [1200, 2800, 2160, 3200]
            ),
            spacer(),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  SECTION 7 – SCOPE, CONSTRAINTS & LIMITATIONS
            // ══════════════════════════════════════════════════
            h1("7. Project Scope, Constraints & Limitations"),

            h2("7.1 What Is Included"),
            bullet("Game start and restart via on-screen button (FR-001)."),
            bullet("Snake movement control via keyboard — arrow keys and WASD (FR-002)."),
            bullet("180° reversal prevention to avoid self-collision via user input (FR-002)."),
            bullet("Food spawning at random positions not occupied by the snake (FR-003)."),
            bullet("Score tracking: +10 per food item, displayed live and on Game Over (FR-003)."),
            bullet("Progressive difficulty: speed increases by 1 FPS every 50 points, up to 20 FPS (FR-003)."),
            bullet("Wall collision detection — game over when snake exits the 20×20 grid (FR-002/FR-003)."),
            bullet("Self-collision detection — game over when snake head meets its own body (FR-002)."),
            bullet("Unit tests for Snake class (5 test cases) and Food class (1 test case) using Jest."),
            spacer(),

            h2("7.2 What Is NOT Included (Out of Scope)"),
            bullet("Pause functionality — the game cannot be paused once started."),
            bullet("Persistent high score — scores are not saved between browser sessions."),
            bullet("Leaderboard or online score sharing."),
            bullet("Sound effects or background music."),
            bullet("Mobile touch / swipe controls."),
            bullet("Unit tests for GameManager and Renderer classes (DOM dependency makes this out of scope for current Jest setup)."),
            bullet("Multiple difficulty levels selectable by the player."),
            bullet("Multiplayer mode."),
            spacer(),

            h2("7.3 Constraints"),
            bullet("The game canvas is fixed at 400×400 pixels and cannot be resized by the player."),
            bullet("The grid is fixed at 20×20 cells — map size cannot be changed at runtime."),
            bullet("The game must be served via a static file server (e.g., npx serve) or opened via file:// in a browser."),
            bullet("Jest tests require Node.js and npm — they cannot be run directly in a browser."),
            spacer(),

            h2("7.4 Limitations"),
            bullet("The game has no backend — all state is lost when the browser tab is closed or refreshed."),
            bullet("GameManager cannot be unit-tested with the current architecture because it directly instantiates Snake and Food without dependency injection. Refactoring to pass instances via constructor would enable full unit test coverage."),
            bullet("The Food.spawn() method may loop indefinitely if all 400 grid cells are occupied by the snake — no timeout guard exists. In practice, this scenario is unreachable in normal gameplay."),
            bullet("The game has not been tested on Safari or legacy browsers — compatibility with those is not guaranteed."),
            spacer(),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  APPENDIX A – GLOSSARY
            // ══════════════════════════════════════════════════
            h1("Appendix A: Glossary"),
            buildTable(
                ["Term", "Meaning"],
                [
                    ["SRS", "Software Requirements Specification — this document."],
                    ["IEEE 830", "A standard guideline for writing SRS documents, published in 1998."],
                    ["Player", "A user who opens the game in a browser and controls the snake via keyboard."],
                    ["Developer/Tester", "The person who writes and tests the game source code."],
                    ["FR", "Functional Requirement — a specific feature the game must implement."],
                    ["NFR", "Non-Functional Requirement — a quality the game must possess (e.g., speed)."],
                    ["HTML5 Canvas", "A browser API that allows 2D graphics to be drawn via JavaScript."],
                    ["OOP", "Object-Oriented Programming — code organized into classes with properties and methods."],
                    ["Game Loop", "A recurring cycle driven by requestAnimationFrame that updates and redraws the game."],
                    ["Tick", "One execution of the game loop — the snake moves one grid cell per tick."],
                    ["FPS", "Frames Per Second — the number of ticks executed per second."],
                    ["Grid", "The 20×20 logical coordinate system used to position the snake and food."],
                    ["Segment", "A single body unit of the snake, occupying one grid cell."],
                    ["Collision", "An event in which the snake's head occupies the same cell as a wall or body segment."],
                    ["Jest", "A JavaScript testing framework used to run automated unit tests via npm test."],
                    ["Babel", "A JavaScript transpiler used to convert ES6 syntax into a format Jest can execute."],
                    ["Change Request", "A formal written request to modify scope after this document has been finalized."],
                ],
                [2200, 7160]
            ),
            spacer(),
            pageBreak(),

            // ══════════════════════════════════════════════════
            //  APPENDIX B – APPROVAL & LEGAL
            // ══════════════════════════════════════════════════
            h1("Appendix B: Document Approval & Legal Agreement"),

            h2("B.1 Contract Reference"),
            infoTable([
                ["Service Agreement Reference No.", "______________________________"],
                ["Agreement Date", "______________________________"],
                ["Developer (Service Provider)", "______________________________"],
                ["Client (Service Recipient)", "______________________________"],
                ["Project Name", "Snake Game (Web-Based)"],
                ["SRS Document Version", "1.0"],
                ["SRS Issue Date", "April 2026"],
            ]),
            spacer(),

            h2("B.2 Scope Confirmation"),
            p("By signing this document, both parties confirm that:"),
            bullet("The features and requirements described in Sections 1 through 7 of this SRS represent the complete and agreed scope of work for this project."),
            bullet("Any feature, behavior, or screen not explicitly described in this document is considered out of scope."),
            bullet("The Client has read and understood the contents of this document, including the Out of Scope items listed in Section 7.2."),
            spacer(),

            h2("B.3 Change Control"),
            p("Any change to the scope defined in this SRS — including adding, removing, or modifying features — must follow this process:"),
            numbered("The requesting party submits a written Change Request describing the proposed change."),
            numbered("The Developer provides a written impact assessment (estimated time and effort)."),
            numbered("Both parties sign a Change Request Addendum before any work on the change begins."),
            numbered("Changes that have not been agreed upon in writing are not binding on either party."),
            spacer(),

            h2("B.4 Acceptance Criteria"),
            p("The project will be considered complete and ready for handover when:"),
            bullet("All functional requirements in Section 3 (FR-001, FR-002, FR-003) have been implemented and are working as described."),
            bullet("All non-functional requirements in Section 4 have been met to a reasonable degree."),
            bullet("Unit tests defined in the project's tests/ folder pass successfully (npm test returns 0 failures)."),
            bullet("The Client has reviewed the deliverable and signed the Acceptance section (B.5) below."),
            spacer(),

            h2("B.5 Approval Signatures"),
            p("By signing below, both parties agree that this SRS document is accurate, complete, and forms part of the binding agreement between them."),
            spacer(80),
            new Table({
                width: { size: 9360, type: WidthType.DXA },
                columnWidths: [2340, 3510, 3510],
                rows: [
                    new TableRow({
                        children: [
                            hCell("", 2340),
                            hCell("Developer (Service Provider)", 3510),
                            hCell("Client (Service Recipient)", 3510),
                        ]
                    }),
                    ...["Full Name", "Title / Role", "Company / Individual", "Signature", "Date"].map((label, i) =>
                        new TableRow({
                            children: [
                                cell(label, { bold: true, bg: C.lightBlue, w: 2340 }),
                                cell(label === "Title / Role" ? "Lead Developer / Student" : "", { bg: i % 2 === 0 ? C.white : C.lightGray, w: 3510 }),
                                cell("", { bg: i % 2 === 0 ? C.white : C.lightGray, w: 3510 }),
                            ]
                        })
                    )
                ]
            }),
            spacer(200),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: "Governing law: This document and the associated Service Agreement are governed by the laws of the Socialist Republic of Vietnam. Any disputes arising from this document shall be resolved in accordance with Vietnamese law.", size: 18, font: "Arial", color: C.gray, italics: true })]
            }),
        ]
    }]
});

Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync("./SRS_SnakeGame.docx", buffer);
    console.log("Done!");
});