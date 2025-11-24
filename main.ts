function dist_to_point(loc: tiles.Location): number {
    let mysprite = Render.getRenderSpriteInstance()
    let dx = loc.x - mysprite.x
    let dy = loc.y - mysprite.y
    return Math.sqrt(dx * dx + dy * dy)
}

//  --- COIN MANAGEMENT ---
class CoinManager {
    //  Spawns a coin and returns it
    public spawn_coin(): Sprite {
        //  Create coin sprite
        let my_sprite = sprites.create(assets.image`heart1`, SpriteKind.Food)
        Render.takeoverSceneSprites()
        my_sprite.scale = 0.5
        my_sprite.setBounceOnWall(true)
        my_sprite.setVelocity(15, 16)
        Render.setSpriteAttribute(my_sprite, RCSpriteAttribute.ZOffset, 2)
        tiles.placeOnRandomTile(my_sprite, assets.tile`transparency16`)
        //  Add simple animation
        Render.setSpriteAnimations(my_sprite, Render.createAnimations(150, [assets.image`heart1`, assets.image`heart2`, assets.image`heart3`]))
        return my_sprite
    }
    
}

class Enemy {
    shoots: boolean
    constructor(shoots: boolean = false, frames: Image[] = []) {
        if (frames.length <= 0) {
            return
        }
        
        let my_sprite = sprites.create(frames[0], SpriteKind.Enemy)
        Render.setSpriteAnimations(my_sprite, Render.createAnimations(150, frames))
        this.shoots = shoots
    }
    
}

class MyCustomSprite extends Sprite {
    my_custom_property: string
    health: number
    constructor(img: Image) {
        //  Call the parent class's constructor
        super(img)
        //  Add custom properties or initialize them here
        this.my_custom_property = "Hello"
        this.health = 100
    }
    
    public update_custom_behavior() {
        //  Define custom behavior for this sprite
        //  For example, move it, change its image, or check for collisions
        this.x += 1
        if (this.x > screen.width) {
            this.x = 0
        }
        
    }
    
}

//  --- ENEMY MANAGEMENT ---
class EnemyManager {
    list_img: Image[]
    list_ani: any[]
    //  Sets up possible enemy types
    constructor() {
        this.list_img = [assets.image`cacoDemon`, assets.image`cacoDemon`, assets.image`cacoDemon`, assets.image`cacoDemon`]
        this.list_ani = []
    }
    
    //  Render.create_animations(150,
    //      [assets.image("enemy"), assets.image("enemy"), assets.image("enemy")],
    //      [assets.image("enemy"), assets.image("enemy"), assets.image("enemy")]
    //  ),
    //  Render.create_animations(150,
    //      [assets.image("enemy"), assets.image("enemy"), assets.image("enemy"), assets.image("enemy")],
    //      [assets.image("enemy"), assets.image("enemy"), assets.image("enemy"), assets.image("enemy")]
    //  )
    //  Creates a random enemy
    public spawn_enemy(): Sprite {
        let loc: tiles.Location;
        let distance: number;
        let index = randint(0, this.list_img.length - 1)
        let my_sprite = sprites.create(this.list_img[index], SpriteKind.Enemy)
        Render.takeoverSceneSprites()
        my_sprite.scale = 0.75
        my_sprite.setBounceOnWall(true)
        //  my_sprite.set_velocity(10, 8)
        my_sprite.follow(Render.getRenderSpriteInstance(), 10)
        //  Place randomly on a tile
        let empty_spaces = tiles.getTilesByType(assets.tile`transparency16`)
        for (let i = empty_spaces.length - 1; i > -1; i += -1) {
            loc = empty_spaces[i]
            distance = dist_to_point(loc)
            if (distance <= 100) {
                empty_spaces.removeAt(i)
            }
            
        }
        let tile_to_place = empty_spaces[randint(0, empty_spaces.length - 1)]
        //  tiles.place_on_random_tile(my_sprite, assets.tile("transparency16"))
        tiles.placeOnTile(my_sprite, tile_to_place)
        Render.setSpriteAnimations(my_sprite, this.list_ani[index])
        return my_sprite
    }
    
}

controller.A.onEvent(ControllerButtonEvent.Pressed, function on_a_pressed() {
    /** Fire projectile in facing direction */
    let speed = 500
    let projectile = sprites.createProjectileFromSprite(assets.image`bullet`, Render.getRenderSpriteInstance(), Render.getAttribute(Render.attribute.dirX) * speed, Render.getAttribute(Render.attribute.dirY) * speed)
    projectile.scale = 0.5
    Render.takeoverSceneSprites()
    music.pewPew.play()
    show_muzzle_flash()
})
//  while controller.B.is_pressed() and Render.get_attribute(Render.attribute.FOV) > Render.get_default_fov() - 0.6:
//      Render.set_attribute(Render.attribute.FOV, Render.get_attribute(Render.attribute.FOV) - 0.06)
//      pause(20)
controller.B.onEvent(ControllerButtonEvent.Pressed, function on_b_pressed() {
    /** Zoom in camera gradually */
    //  Render.jump(Render.get_render_sprite_variable())
    Render.moveWithController(5, 3, 1)
})
controller.B.onEvent(ControllerButtonEvent.Released, function on_b_released() {
    /** Reset zoom out */
    while (Render.getAttribute(Render.attribute.fov) < Render.getDefaultFov()) {
        Render.setAttribute(Render.attribute.fov, Render.getAttribute(Render.attribute.fov) + 0.06)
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
        music.smallCrash.play()
        info.changeScoreBy(1)
        sprite.destroy()
        let particle_sprite = sprites.create(assets.image`explosion1`)
        particle_sprite.setPosition(other_sprite.x, other_sprite.y)
        other_sprite.destroy()
        Render.setSpriteAnimations(particle_sprite, Render.createAnimations(100, [assets.image`explosion1`, assets.image`explosion2`, assets.image`explosion3`, assets.image`explosion4`]))
        pause(300)
        game.setGameOverEffect(false, effects.splatter)
        particle_sprite.destroy()
    })
    sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function on_player_coin_overlap(player_sprite: Sprite, coin_sprite: Sprite) {
        music.baDing.play()
        info.changeLifeBy(1)
        let particle_sprite = sprites.create(assets.image`heart4`)
        particle_sprite.setPosition(coin_sprite.x, coin_sprite.y)
        coin_sprite.destroy()
        Render.setSpriteAnimations(particle_sprite, Render.createAnimations(100, [assets.image`heart4`, assets.image`heart5`]))
        pause(300)
        particle_sprite.destroy()
    })
    sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function on_player_enemy_overlap(player_sprite: Sprite, enemy_sprite: Sprite) {
        music.zapped.play()
        info.changeLifeBy(-1)
        enemy_sprite.destroy()
    })
}

let muzzle_flash_sprite : Sprite = null
function show_muzzle_flash() {
    
    if (muzzle_flash_sprite != null) {
        muzzle_flash_sprite.destroy()
    }
    
    muzzle_flash_sprite = sprites.create(assets.image`flash1`)
    muzzle_flash_sprite.setScale(0.3, ScaleAnchor.Middle)
    Render.takeoverSceneSprites()
    let offset_x = Render.getAttribute(Render.attribute.dirX) * 5
    let offset_y = Render.getAttribute(Render.attribute.dirY) * 5
    muzzle_flash_sprite.setPosition(Render.getRenderSpriteInstance().x + offset_x, Render.getRenderSpriteInstance().y + offset_y)
    Render.setSpriteAnimations(muzzle_flash_sprite, Render.createAnimations(50, [assets.image`flash1`, assets.image`flash2`, assets.image`flash3`]))
    Render.setSpriteAttribute(muzzle_flash_sprite, RCSpriteAttribute.ZOffset, 1)
    pause(150)
    muzzle_flash_sprite.destroy()
    muzzle_flash_sprite = null
}

//  --- GAME INITIALIZATION ---
function initialize_game() {
    let i: number;
    
    //  Setup world
    game.stats = true
    //  test = ""
    //  game.ask_for_string(test, 5, True)
    info.setLife(10)
    tiles.setCurrentTilemap(tilemap`level4`)
    scene.setBackgroundImage(assets.image`background`)
    Render.getRenderSpriteInstance().setPosition(114, 115)
    game.splash("DOOM", "(Budget version)")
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
    //  blaster = sprites.create(assets.image("blaster"))
    //  blaster.set_scale(0.8, ScaleAnchor.BOTTOM)
    forever(function on_forever() {
        if (muzzle_flash_sprite == null) {
            return
        }
        
        let offset_x = Render.getAttribute(Render.attribute.dirX) * 5
        let offset_y = Render.getAttribute(Render.attribute.dirY) * 5
        muzzle_flash_sprite.setPosition(Render.getRenderSpriteInstance().x + offset_x, Render.getRenderSpriteInstance().y + offset_y)
    })
    game.onUpdateInterval(1000, function on_update_interval() {
        enemy_manager.spawn_enemy()
    })
}

//  sprite = sprites.create(assets.image("blaster"), SpriteKind.player)
//  sprite.set_stay_in_screen(True)
//  --- START GAME ---
initialize_game()
