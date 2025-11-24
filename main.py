def dist_to_point(loc: tiles.Location):
    mysprite = Render.get_render_sprite_instance()
    dx = loc.x - mysprite.x
    dy = loc.y - mysprite.y
    return Math.sqrt(dx*dx + dy*dy) 

# --- COIN MANAGEMENT ---
class CoinManager:
    # Spawns a coin and returns it
    def spawn_coin(self):
        # Create coin sprite
        my_sprite = sprites.create(assets.image("heart1"), SpriteKind.food)
        Render.takeover_scene_sprites()
        my_sprite.scale = 0.5
        my_sprite.set_bounce_on_wall(True)
        my_sprite.set_velocity(15, 16)
        Render.set_sprite_attribute(my_sprite, RCSpriteAttribute.ZOFFSET, 2)
        tiles.place_on_random_tile(my_sprite, assets.tile("transparency16"))

        # Add simple animation
        Render.set_sprite_animations(my_sprite,
            Render.create_animations(150, [
                assets.image("heart1"), 
                assets.image("heart2"),
                assets.image("heart3")
            ])
        )
        return my_sprite

class Enemy:
    def __init__(self, shoots: bool = False, frames: List[Image] = []):
        if (len(frames) <= 0): return

        my_sprite = sprites.create(frames[0], SpriteKind.enemy)
        Render.set_sprite_animations(my_sprite, Render.create_animations(150, frames))

        self.shoots = shoots

class MyCustomSprite(Sprite):
    def __init__(self, img: Image):
        # Call the parent class's constructor
        super().__init__(img)
        # Add custom properties or initialize them here
        self.my_custom_property = "Hello"
        self.health = 100

    def update_custom_behavior(self):
        # Define custom behavior for this sprite
        # For example, move it, change its image, or check for collisions
        self.x += 1
        if self.x > screen.width:
            self.x = 0

# --- ENEMY MANAGEMENT ---
class EnemyManager:
    # Sets up possible enemy types
    def __init__(self):
        self.list_img = [assets.image("cacoDemon"), assets.image("cacoDemon"), assets.image("cacoDemon"), assets.image("cacoDemon")]
        self.list_ani = [
            # Render.create_animations(150,
            #     [assets.image("enemy"), assets.image("enemy"), assets.image("enemy")],
            #     [assets.image("enemy"), assets.image("enemy"), assets.image("enemy")]
            # ),
            # Render.create_animations(150,
            #     [assets.image("enemy"), assets.image("enemy"), assets.image("enemy"), assets.image("enemy")],
            #     [assets.image("enemy"), assets.image("enemy"), assets.image("enemy"), assets.image("enemy")]
            # )
        ]

    # Creates a random enemy
    def spawn_enemy(self):
        index = randint(0, len(self.list_img) - 1)
        my_sprite = sprites.create(self.list_img[index], SpriteKind.enemy)
        Render.takeover_scene_sprites()
        my_sprite.scale = 0.75
        my_sprite.set_bounce_on_wall(True)
        # my_sprite.set_velocity(10, 8)
        my_sprite.follow(Render.get_render_sprite_instance(), 10)

        # Place randomly on a tile
        empty_spaces = tiles.get_tiles_by_type(assets.tile("transparency16"))

        for i in range(len(empty_spaces) - 1, -1, -1):
            loc = empty_spaces[i]
            distance = dist_to_point(loc)
            if distance <= 100:
                empty_spaces.remove_at(i)

        tile_to_place = empty_spaces[randint(0, len(empty_spaces)-1)]
        # tiles.place_on_random_tile(my_sprite, assets.tile("transparency16"))
        tiles.place_on_tile(my_sprite, tile_to_place)

        Render.set_sprite_animations(my_sprite, self.list_ani[index])
        return my_sprite

def on_a_pressed():
    """Fire projectile in facing direction"""
    speed = 500
    projectile = sprites.create_projectile_from_sprite(
        assets.image("bullet"),
        Render.get_render_sprite_instance(),
        Render.get_attribute(Render.attribute.DIR_X) * speed,
        Render.get_attribute(Render.attribute.DIR_Y) * speed
    )
    projectile.scale = 0.5
    Render.takeover_scene_sprites()
    music.pew_pew.play()
    show_muzzle_flash()

controller.A.on_event(ControllerButtonEvent.PRESSED, on_a_pressed)

def on_b_pressed():
    """Zoom in camera gradually"""
    # Render.jump(Render.get_render_sprite_variable())
    Render.moveWithController(5, 3, 1)
    # while controller.B.is_pressed() and Render.get_attribute(Render.attribute.FOV) > Render.get_default_fov() - 0.6:
    #     Render.set_attribute(Render.attribute.FOV, Render.get_attribute(Render.attribute.FOV) - 0.06)
    #     pause(20)

controller.B.on_event(ControllerButtonEvent.PRESSED, on_b_pressed)

def on_b_released():
    """Reset zoom out"""
    while Render.get_attribute(Render.attribute.FOV) < Render.get_default_fov():
        Render.set_attribute(Render.attribute.FOV, Render.get_attribute(Render.attribute.FOV) + 0.06)
        pause(20)

controller.B.on_event(ControllerButtonEvent.RELEASED, on_b_released)

def on_menu_pressed():
    """Toggle camera mode"""
    Render.toggle_view_mode()

controller.menu.on_event(ControllerButtonEvent.PRESSED, on_menu_pressed)

is_invulnerable = False
# --- COLLISION HANDLERS ---
def setup_collisions():
    # Enemy hit by projectile
    def on_enemy_projectile_overlap(sprite, other_sprite):
        music.small_crash.play()
        info.change_score_by(1)
        sprite.destroy()

        particle_sprite = sprites.create(assets.image("explosion1"))
        particle_sprite.set_position(other_sprite.x, other_sprite.y)
        other_sprite.destroy()

        Render.set_sprite_animations(particle_sprite,
            Render.create_animations(100, [
                assets.image("explosion1"),
                assets.image("explosion2"),
                assets.image("explosion3"),
                assets.image("explosion4")
            ])
        )
        pause(300)
        
        game.set_game_over_effect(False, effects.splatter)
        particle_sprite.destroy()

    # Player collects coin
    def on_player_coin_overlap(player_sprite, coin_sprite):
        music.ba_ding.play()
        info.change_life_by(1)

        particle_sprite = sprites.create(assets.image("heart4"))
        particle_sprite.set_position(coin_sprite.x, coin_sprite.y)
        coin_sprite.destroy()

        Render.set_sprite_animations(particle_sprite,
            Render.create_animations(100, [
                assets.image("heart4"),
                assets.image("heart5"),
            ])
        )
        pause(300)        
        particle_sprite.destroy()   
    
    # Player hits enemy
    def on_player_enemy_overlap(player_sprite, enemy_sprite):
        music.zapped.play()
        info.change_life_by(-1)
        enemy_sprite.destroy()

    sprites.on_overlap(SpriteKind.enemy, SpriteKind.projectile, on_enemy_projectile_overlap)
    sprites.on_overlap(SpriteKind.player, SpriteKind.food, on_player_coin_overlap)
    sprites.on_overlap(SpriteKind.player, SpriteKind.enemy, on_player_enemy_overlap)

muzzle_flash_sprite: Sprite = None

def show_muzzle_flash(): 
    global muzzle_flash_sprite   

    if (muzzle_flash_sprite != None):
        muzzle_flash_sprite.destroy()

    muzzle_flash_sprite = sprites.create(assets.image("flash1"))
    muzzle_flash_sprite.set_scale(0.3, ScaleAnchor.MIDDLE)
    Render.takeover_scene_sprites()
    
    offset_x = Render.get_attribute(Render.attribute.DIR_X) * 5
    offset_y = Render.get_attribute(Render.attribute.DIR_Y) * 5

    muzzle_flash_sprite.set_position(Render.get_render_sprite_instance().x + offset_x, Render.get_render_sprite_instance().y + offset_y)
    Render.set_sprite_animations(muzzle_flash_sprite,
    Render.create_animations(50, [
            assets.image("flash1"),
            assets.image("flash2"),
            assets.image("flash3"),
        ])
    )
    Render.set_sprite_attribute(muzzle_flash_sprite, RCSpriteAttribute.ZOFFSET, 1)
    pause(150)
    muzzle_flash_sprite.destroy()
    muzzle_flash_sprite = None

# --- GAME INITIALIZATION ---
def initialize_game():
    global muzzle_flash_sprite
    # Setup world
    game.stats = True

    # test = ""
    # game.ask_for_string(test, 5, True)

    info.set_life(10)
    tiles.set_current_tilemap(tilemap("level4"))
    scene.set_background_image(assets.image("background"))
    Render.get_render_sprite_instance().set_position(114, 115)

    game.splash("DOOM", "(Budget version)")

    # Create coins
    coin_manager = CoinManager()
    for i in range(8):
        coin_manager.spawn_coin()

    # Create enemies
    enemy_manager = EnemyManager()
    for i in range(8):
        enemy_manager.spawn_enemy()

    # Setup player controls and collisions
    setup_collisions()
    
    # blaster = sprites.create(assets.image("blaster"))
    # blaster.set_scale(0.8, ScaleAnchor.BOTTOM)
    def on_forever():
        if (muzzle_flash_sprite == None): 
            return
        offset_x = Render.get_attribute(Render.attribute.DIR_X) * 5
        offset_y = Render.get_attribute(Render.attribute.DIR_Y) * 5

        muzzle_flash_sprite.set_position(Render.get_render_sprite_instance().x + offset_x, Render.get_render_sprite_instance().y + offset_y)
    forever(on_forever)

    def on_update_interval():
        enemy_manager.spawn_enemy()
    game.on_update_interval(1000, on_update_interval)

    # sprite = sprites.create(assets.image("blaster"), SpriteKind.player)
    # sprite.set_stay_in_screen(True)

# --- START GAME ---
initialize_game()