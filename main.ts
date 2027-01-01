namespace SpriteKind {
    export const GladiatorCar = SpriteKind.create()
    export const Wrench = SpriteKind.create()
    export const WreckingBall = SpriteKind.create()
}

// Battle Car State
let turboActive = false
let turboEnergy = 100
let wreckingAmmo = 3
let aimX = 0
let aimY = -1
let wave = 1

// Dirt Stadium Arena, 6 Armor Hearts & Visible Score
scene.setBackgroundColor(14)
info.setLife(6)
info.setScore(0)
info.changeScoreBy(1)
info.changeScoreBy(-1)

// Draw Stadium Boundary Ring
let arenaWallImg = image.create(160, 120)
arenaWallImg.drawRect(4, 4, 152, 112, 2)
arenaWallImg.drawRect(5, 5, 150, 110, 5)
let bgDecor = sprites.create(arenaWallImg, SpriteKind.Food)
bgDecor.setPosition(80, 60)
bgDecor.z = 1

// Player Armored Battle Car
let playerCar = sprites.create(img`
    . . . 5 5 5 5 5 5 . . .
    . . 5 2 2 2 2 2 2 5 . .
    . f 2 9 9 9 9 9 9 2 f .
    . f 2 9 1 1 1 1 9 2 f .
    . 5 2 2 2 2 2 2 2 2 5 .
    . 5 2 5 2 2 2 2 5 2 5 .
    . 5 2 5 2 2 2 2 5 2 5 .
    . f 2 2 2 2 2 2 2 2 f .
    . f 2 2 9 9 9 9 2 2 f .
    . . 5 2 2 2 2 2 2 5 . .
    . . . 4 4 . . 4 4 . . .
`, SpriteKind.Player)
playerCar.setPosition(80, 80)
controller.moveSprite(playerCar, 95, 95)
playerCar.setStayInScreen(true)
playerCar.z = 10
playerCar.sayText("B:TURBO RAM  A:WRECK BALL", 2200)

// Spiked Wrecking Ball & Repair Wrench Sprites
let wreckBallImg = img`
    . . 1 . 1 . .
    . 1 c c c 1 .
    1 c b 1 b c 1
    . c 1 1 1 c .
    1 c b 1 b c 1
    . 1 c c c 1 .
    . . 1 . 1 . .
`

let wrenchImg = img`
    . . 9 9 . .
    . 9 1 1 9 .
    . 9 9 9 9 .
    . . 9 9 . .
    . . 9 9 . .
    . 9 1 1 9 .
    . . 9 9 . .
`

// Track Driving Direction & Turbo Ram Mode
game.onUpdate(function () {
    let dx = 0
    let dy = 0
    if (controller.left.isPressed()) dx = -1
    if (controller.right.isPressed()) dx = 1
    if (controller.up.isPressed()) dy = -1
    if (controller.down.isPressed()) dy = 1
    if (dx != 0 || dy != 0) {
        aimX = dx
        aimY = dy
    }

    // Hold Button B for Invincible Turbo Ram Speed!
    if (controller.B.isPressed() && turboEnergy > 3) {
        turboActive = true
        turboEnergy += -1.6
        controller.moveSprite(playerCar, 165, 165)
        playerCar.startEffect(effects.fire, 80)
    } else {
        turboActive = false
        turboEnergy = Math.min(100, turboEnergy + 0.5)
        controller.moveSprite(playerCar, 95, 95)
    }
})

// Button A: Launch Bouncing Spiked Wrecking Ball
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (wreckingAmmo > 0) {
        wreckingAmmo += -1
        music.pewPew.play()
        let ball = sprites.createProjectileFromSprite(wreckBallImg, playerCar, aimX * 150, aimY * 150)
        ball.setKind(SpriteKind.WreckingBall)
        ball.setBounceOnWall(true)
        ball.lifespan = 2200
        playerCar.sayText("BALLS LEFT: " + wreckingAmmo, 600)
    } else {
        playerCar.sayText("GRAB WRENCHES FOR AMMO!", 700)
        music.zapped.play()
    }
})

// Spawn Rival Gladiator Cars every 2.8 seconds
game.onUpdateInterval(2800, function () {
    if (sprites.allOfKind(SpriteKind.GladiatorCar).length >= 5) return
    wave += 1
    let rival = sprites.create(img`
        . . . 8 8 8 8 8 8 . . .
        . . 8 6 6 6 6 6 6 8 . .
        . f 6 9 9 9 9 9 9 6 f .
        . f 6 9 1 1 1 1 9 6 f .
        . 8 6 6 6 6 6 6 6 6 8 .
        . 8 6 4 6 6 6 6 4 6 8 .
        . 8 6 4 6 6 6 6 4 6 8 .
        . f 6 6 6 6 6 6 6 6 f .
        . f 6 6 9 9 9 9 6 6 f .
        . . 8 6 6 6 6 6 6 8 . .
        . . . 2 2 . . 2 2 . . .
    `, SpriteKind.GladiatorCar)
    rival.setPosition(randint(0, 1) == 0 ? 12 : 148, randint(14, 106))
    rival.follow(playerCar, Math.min(75, 42 + wave * 2))
    rival.z = 8
})

// Spawn Repair Wrenches & Wrecking Ball Crates
game.onUpdateInterval(4200, function () {
    if (sprites.allOfKind(SpriteKind.Wrench).length >= 2) return
    let item = sprites.create(wrenchImg, SpriteKind.Wrench)
    item.setPosition(randint(18, 142), randint(18, 102))
    item.z = 4
})

// Collect Repair Wrench (+1 Heart, +2 Wrecking Balls, Full Turbo)
sprites.onOverlap(SpriteKind.Player, SpriteKind.Wrench, function (car, item) {
    item.destroy(effects.confetti, 200)
    music.powerUp.play()
    turboEnergy = 100
    wreckingAmmo += 2
    info.changeScoreBy(20)
    if (info.life() < 6) {
        info.changeLifeBy(1)
    }
    playerCar.sayText("REPAIRED +2 BALLS!", 800)
})

// Wrecking Ball Smashes Rival Car (+40 Points)
sprites.onOverlap(SpriteKind.WreckingBall, SpriteKind.GladiatorCar, function (ball, rival) {
    ball.destroy(effects.fire, 150)
    rival.destroy(effects.disintegrate, 250)
    scene.cameraShake(4, 200)
    music.bigCrash.play()
    info.changeScoreBy(40)
    playerCar.sayText("WRECKED! +40", 700)
})

// Car-on-Car Collision: Turbo Ram = YOU Smash Them! Normal = Take Damage!
sprites.onOverlap(SpriteKind.Player, SpriteKind.GladiatorCar, function (car, rival) {
    if (turboActive) {
        rival.destroy(effects.disintegrate, 250)
        scene.cameraShake(5, 220)
        music.bigCrash.play()
        info.changeScoreBy(50)
        playerCar.sayText("TURBO SMASH! +50", 700)
    } else {
        rival.destroy(effects.fire, 200)
        scene.cameraShake(4, 200)
        music.zapped.play()
        info.changeLifeBy(-1)
        playerCar.sayText("HOLD B TO RAM!", 800)
    }
})
