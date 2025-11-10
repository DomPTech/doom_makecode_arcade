//  --- COIN MANAGEMENT ---
class CoinManager {
    //  Spawns a coin and returns it
    public spawn_coin(): Sprite {
        //  Create coin sprite
        let my_sprite = sprites.create(assets.image`coin0`, SpriteKind.Food)
        Render.takeoverSceneSprites()
        my_sprite.scale = 0.5
        my_sprite.setBounceOnWall(true)
        my_sprite.setVelocity(15, 16)
        Render.setOffsetZ(my_sprite, -24)
        //  Place randomly on a tile
        tiles.placeOnRandomTile(my_sprite, assets.tile`transparency16`)
        //  Add simple animation
        Render.setSpriteAnimations(my_sprite, Render.createAnimations(150, [assets.image`coin3`, assets.image`coin0`]))
        return my_sprite
    }
    
}

//  --- ENEMY MANAGEMENT ---
class EnemyManager {
    list_img: Image[]
    list_ani: Render.Animations[]
    //  Sets up possible enemy types
    constructor() {
        this.list_img = [assets.image`myImage`, assets.image`myImage`, assets.image`myImage`, assets.image`myImage`]
        this.list_ani = [Render.createAnimations(150, [assets.image`enemy`, assets.image`enemy`, assets.image`enemy`], [assets.image`enemy`, assets.image`enemy`, assets.image`enemy`]), Render.createAnimations(150, [assets.image`enemy`, assets.image`enemy`, assets.image`enemy`, assets.image`enemy`], [assets.image`enemy`, assets.image`enemy`, assets.image`enemy`, assets.image`enemy`])]
    }
    
    //  Creates a random enemy
    public spawn_enemy(): Sprite {
        let index = randint(0, this.list_img.length - 1)
        let my_sprite = sprites.create(this.list_img[index], SpriteKind.Enemy)
        Render.takeoverSceneSprites()
        my_sprite.scale = 0.5
        //  my_sprite.set_bounce_on_wall(True)
        //  my_sprite.set_velocity(10, 8)
        my_sprite.follow(Render.getRenderSpriteInstance(), 10)
        tiles.placeOnRandomTile(my_sprite, assets.tile`transparency16`)
        Render.setSpriteAnimations(my_sprite, this.list_ani[index])
        return my_sprite
    }
    
}

controller.A.onEvent(ControllerButtonEvent.Pressed, function on_a_pressed() {
    /** Fire projectile in facing direction */
    let speed = 500
    let projectile = sprites.createProjectileFromSprite(assets.image`bullet`, Render.getRenderSpriteInstance(), Render.getAttribute(Render.attribute.dirX) * speed, Render.getAttribute(Render.attribute.dirY) * speed)
    projectile.scale = 0.5
    music.baDing.play()
})
controller.B.onEvent(ControllerButtonEvent.Pressed, function on_b_pressed() {
    /** Zoom in camera gradually */
    while (controller.B.isPressed() && Render.getAttribute(Render.attribute.fov) > Render.getDefaultFov() - 0.6) {
        Render.SetAttribute(Render.attribute.fov, Render.getAttribute(Render.attribute.fov) - 0.06)
        pause(20)
    }
})
controller.B.onEvent(ControllerButtonEvent.Released, function on_b_released() {
    /** Reset zoom out */
    while (Render.getAttribute(Render.attribute.fov) < Render.getDefaultFov()) {
        Render.SetAttribute(Render.attribute.fov, Render.getAttribute(Render.attribute.fov) + 0.06)
        pause(20)
    }
})
controller.menu.onEvent(ControllerButtonEvent.Pressed, function on_menu_pressed() {
    /** Toggle camera mode */
    Render.toggleViewMode()
})
let is_invulnerable = false
//  --- COLLISION HANDLERS ---
function setup_collisions() {
    //  Enemy hit by projectile
    //  Player collects coin
    //  Player hits enemy
    sprites.onOverlap(SpriteKind.Enemy, SpriteKind.Projectile, function on_enemy_projectile_overlap(sprite: Sprite, other_sprite: Sprite) {
        music.baDing.play()
        info.changeScoreBy(1)
        sprite.destroy()
        other_sprite.destroy()
    })
    sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function on_player_coin_overlap(player_sprite: Sprite, coin_sprite: Sprite) {
        music.baDing.play()
        info.changeLifeBy(1)
        coin_sprite.destroy()
    })
    sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function on_player_enemy_overlap(player_sprite: Sprite, enemy_sprite: Sprite) {
        music.baDing.play()
        info.changeLifeBy(-1)
        enemy_sprite.destroy()
    })
}

//  --- GAME INITIALIZATION ---
function initialize_game() {
    let i: number;
    //  Setup world
    game.stats = true
    tiles.setCurrentTilemap(tilemap`level0`)
    scene.setBackgroundImage(assets.image`background`)
    Render.getRenderSpriteInstance().setPosition(114, 115)
    //  Create coins
    let coin_manager = new CoinManager()
    for (i = 0; i < 8; i++) {
        coin_manager.spawn_coin()
    }
    //  Create enemies
    let enemy_manager = new EnemyManager()
    for (i = 0; i < 8; i++) {
        enemy_manager.spawn_enemy()
    }
    //  Setup player controls and collisions
    setup_collisions()
    forever(function on_forever() {
        coin_manager.spawn_coin()
        pause(1000)
    })
}

//  sprite = sprites.create(assets.image("blaster"), SpriteKind.player)
//  sprite.set_stay_in_screen(True)
//  --- START GAME ---
initialize_game()
