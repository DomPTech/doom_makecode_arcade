# --- COIN MANAGEMENT ---
class CoinManager:
    # Spawns a coin and returns it
    def spawn_coin(self):
        # Create coin sprite
        my_sprite = sprites.create(assets.image("coin0"), SpriteKind.food)
        Render.takeover_scene_sprites()
        my_sprite.scale = 0.5
        my_sprite.set_bounce_on_wall(True)
        my_sprite.set_velocity(15, 16)
        Render.set_offset_z(my_sprite, -24)

        # Place randomly on a tile
        tiles.place_on_random_tile(my_sprite, assets.tile("transparency16"))

        # Add simple animation
        Render.set_sprite_animations(my_sprite,
            Render.create_animations(150, [
                assets.image("coin3"), assets.image("coin0")
            ])
        )
        return my_sprite

# --- ENEMY MANAGEMENT ---
class EnemyManager:
    # Sets up possible enemy types
    def __init__(self):
        self.list_img = [assets.image("myImage"), assets.image("myImage"), assets.image("myImage"), assets.image("myImage")]
        self.list_ani = [
            Render.create_animations(150,
                [assets.image("enemy"), assets.image("enemy"), assets.image("enemy")],
                [assets.image("enemy"), assets.image("enemy"), assets.image("enemy")]
            ),
            Render.create_animations(150,
                [assets.image("enemy"), assets.image("enemy"), assets.image("enemy"), assets.image("enemy")],
                [assets.image("enemy"), assets.image("enemy"), assets.image("enemy"), assets.image("enemy")]
            )
        ]

    # Creates a random enemy
    def spawn_enemy(self):
        index = randint(0, len(self.list_img) - 1)
        my_sprite = sprites.create(self.list_img[index], SpriteKind.enemy)
        Render.takeover_scene_sprites()
        my_sprite.scale = 0.5
        # my_sprite.set_bounce_on_wall(True)
        # my_sprite.set_velocity(10, 8)
        my_sprite.follow(Render.get_render_sprite_instance(), 10)
        tiles.place_on_random_tile(my_sprite, assets.tile("transparency16"))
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
    music.ba_ding.play()

controller.A.on_event(ControllerButtonEvent.PRESSED, on_a_pressed)

def on_b_pressed():
    """Zoom in camera gradually"""
    while controller.B.is_pressed() and Render.get_attribute(Render.attribute.FOV) > Render.get_default_fov() - 0.6:
        Render.set_attribute(Render.attribute.FOV, Render.get_attribute(Render.attribute.FOV) - 0.06)
        pause(20)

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
        music.ba_ding.play()
        info.change_score_by(1)
        sprite.destroy()
        other_sprite.destroy()

    # Player collects coin
    def on_player_coin_overlap(player_sprite, coin_sprite):
        music.ba_ding.play()
        info.change_life_by(1)
        coin_sprite.destroy()
    
    # Player hits enemy
    def on_player_enemy_overlap(player_sprite, enemy_sprite):
        music.ba_ding.play()
        info.change_life_by(-1)
        enemy_sprite.destroy()

    sprites.on_overlap(SpriteKind.enemy, SpriteKind.projectile, on_enemy_projectile_overlap)
    sprites.on_overlap(SpriteKind.player, SpriteKind.food, on_player_coin_overlap)
    sprites.on_overlap(SpriteKind.player, SpriteKind.enemy, on_player_enemy_overlap)

# --- GAME INITIALIZATION ---
def initialize_game():
    # Setup world
    game.stats = True
    tiles.set_current_tilemap(tilemap("level0"))
    scene.set_background_image(assets.image("background"))
    Render.get_render_sprite_instance().set_position(114, 115)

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
    
    def on_forever():
        coin_manager.spawn_coin()
        pause(1000)
    forever(on_forever)

    # sprite = sprites.create(assets.image("blaster"), SpriteKind.player)
    # sprite.set_stay_in_screen(True)

# --- START GAME ---
initialize_game()