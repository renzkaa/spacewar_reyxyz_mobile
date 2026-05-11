//board
let tileSize = 32;
let rows = 16;
let columns = 16;

let board;
let boardWidth = tileSize * columns;
let boardHeight = tileSize * rows;
let context;

//ship
let shipWidth = tileSize*2;
let shipHeight = tileSize;
let shipX = tileSize * columns/2 - tileSize;
let shipY = tileSize * rows - tileSize*2;

let ship = {
    x : shipX,
    y : shipY,
    width : shipWidth,
    height : shipHeight
}

let shipImg;
let shipVelocityX = tileSize;

//aliens
let alienArray = [];
let alienWidth = tileSize*2;
let alienHeight = tileSize;
let alienX = tileSize;
let alienY = tileSize;
let alienImg;

let alienRows = 2;
let alienColumns = 3;
let alienCount = 0;
let alienVelocityX = 1;

//bullets
let bulletArray = [];
let bulletVelocityY = -10;

let score = 0;
let gameOver = false;

// kontrol tombol HP
let moveInterval = null;

function startMove(direction) {
    stopMove();
    doMove(direction);
    moveInterval = setInterval(function () {
        doMove(direction);
    }, 100);
}

function stopMove() {
    if (moveInterval) {
        clearInterval(moveInterval);
        moveInterval = null;
    }
}

function doMove(direction) {
    if (gameOver) return;
    if (direction === "left" && ship.x - shipVelocityX >= 0) {
        ship.x -= shipVelocityX;
    } else if (direction === "right" && ship.x + shipVelocityX + ship.width <= board.width) {
        ship.x += shipVelocityX;
    }
}

function fireBullet() {
    if (gameOver) return;
    let bullet = {
        x : ship.x + ship.width * 15 / 32,
        y : ship.y,
        width : tileSize / 8,
        height : tileSize / 2,
        used : false
    }
    bulletArray.push(bullet);
}

window.onload = function() {
    board = document.getElementById("board");
    board.width = boardWidth;
    board.height = boardHeight;
    context = board.getContext("2d");

    shipImg = new Image();
    shipImg.src = "./nave.png";
    shipImg.onload = function() {
        context.drawImage(shipImg, ship.x, ship.y, ship.width, ship.height);
    }

    alienImg = new Image();
    alienImg.src = "./alien.png";
    createAliens();

    requestAnimationFrame(update);
    document.addEventListener("keydown", moveShip);
    document.addEventListener("keyup", shoot);

    // --- Tombol KIRI ---
    const leftBtn = document.getElementById("leftBtn");
    leftBtn.addEventListener("touchstart", function (e) {
        e.preventDefault();
        startMove("left");
    }, { passive: false });
    leftBtn.addEventListener("touchend", function (e) {
        e.preventDefault();
        stopMove();
    }, { passive: false });
    leftBtn.addEventListener("touchcancel", function (e) {
        e.preventDefault();
        stopMove();
    }, { passive: false });

    // --- Tombol KANAN ---
    const rightBtn = document.getElementById("rightBtn");
    rightBtn.addEventListener("touchstart", function (e) {
        e.preventDefault();
        startMove("right");
    }, { passive: false });
    rightBtn.addEventListener("touchend", function (e) {
        e.preventDefault();
        stopMove();
    }, { passive: false });
    rightBtn.addEventListener("touchcancel", function (e) {
        e.preventDefault();
        stopMove();
    }, { passive: false });

    // --- Tombol TEMBAK ---
    const shootBtn = document.getElementById("shootBtn");
    shootBtn.addEventListener("touchstart", function (e) {
        e.preventDefault();
        fireBullet();
    }, { passive: false });

    // Mouse support (testing di PC)
    leftBtn.addEventListener("mousedown", function () { startMove("left"); });
    leftBtn.addEventListener("mouseup", stopMove);
    leftBtn.addEventListener("mouseleave", stopMove);

    rightBtn.addEventListener("mousedown", function () { startMove("right"); });
    rightBtn.addEventListener("mouseup", stopMove);
    rightBtn.addEventListener("mouseleave", stopMove);

    shootBtn.addEventListener("mousedown", fireBullet);
}

function update() {
    requestAnimationFrame(update);

    if (gameOver) {
        localStorage.setItem("finalScore", score);
        window.location.href = "./gameover.html";
        return;
    }

    context.clearRect(0, 0, board.width, board.height);
    context.drawImage(shipImg, ship.x, ship.y, ship.width, ship.height);

    for (let i = 0; i < alienArray.length; i++) {
        let alien = alienArray[i];
        if (alien.alive) {
            alien.x += alienVelocityX;

            if (alien.x + alien.width >= board.width || alien.x <= 0) {
                alienVelocityX *= -1;
                alien.x += alienVelocityX*2;

                for (let j = 0; j < alienArray.length; j++) {
                    alienArray[j].y += alienHeight;
                }
            }
            context.drawImage(alienImg, alien.x, alien.y, alien.width, alien.height);

            if (alien.y >= ship.y) {
                gameOver = true;
            }
        }
    }

    for (let i = 0; i < bulletArray.length; i++) {
        let bullet = bulletArray[i];
        bullet.y += bulletVelocityY;
        context.fillStyle = "white";
        context.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);

        for (let j = 0; j < alienArray.length; j++) {
            let alien = alienArray[j];
            if (!bullet.used && alien.alive && detectCollision(bullet, alien)) {
                bullet.used = true;
                alien.alive = false;
                alienCount--;
                score += 100;
            }
        }
    }

    while (bulletArray.length > 0 && (bulletArray[0].used || bulletArray[0].y < 0)) {
        bulletArray.shift();
    }

    if (alienCount == 0) {
        score += alienColumns * alienRows * 100;
        alienColumns = Math.min(alienColumns + 1, columns/2 - 2);
        alienRows = Math.min(alienRows + 1, rows - 4);
        if (alienVelocityX > 0) {
            alienVelocityX += 0.2;
        } else {
            alienVelocityX -= 0.2;
        }
        alienArray = [];
        bulletArray = [];
        createAliens();
    }

    context.fillStyle = "white";
    context.font = "16px courier";
    context.fillText(score, 5, 20);
}

function moveShip(e) {
    if (gameOver) return;
    if (e.code == "ArrowLeft" && ship.x - shipVelocityX >= 0) {
        ship.x -= shipVelocityX;
    }
    else if (e.code == "ArrowRight" && ship.x + shipVelocityX + ship.width <= board.width) {
        ship.x += shipVelocityX;
    }
}

function createAliens() {
    for (let c = 0; c < alienColumns; c++) {
        for (let r = 0; r < alienRows; r++) {
            let alien = {
                img : alienImg,
                x : alienX + c*alienWidth,
                y : alienY + r*alienHeight,
                width : alienWidth,
                height : alienHeight,
                alive : true
            }
            alienArray.push(alien);
        }
    }
    alienCount = alienArray.length;
}

function shoot(e) {
    if (gameOver) return;
    if (e.code == "Space") {
        fireBullet();
    }
}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}