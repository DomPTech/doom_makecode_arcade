// Auto-generated code. Do not edit.
namespace myTiles {
    //% fixedInstance jres blockIdentity=images._tile
    export const transparency16 = image.ofBuffer(hex``);

    helpers._registerFactory("tilemap", function(name: string) {
        switch(helpers.stringTrim(name)) {
            case "level1":
            case "level1":return tiles.createTilemap(hex`1000100001010101010101010101010101010101010000000000000000000000000000010100000000000000000000000000000101000000000000000000000000000001010000000403020000020202000000010100000002060600000000020000000101000000020606050600000200000001010000000000000000000000000000010100000000000000000000000000000101000000020000000000000200000001010000000200000000000002000000010100000002020200000202020000000101000000000000000000000000000001010000000000050000000000000000010100000000000000000000000000000101010101010101010101010101010101`, img`
2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 
2 . . . . . . . . . . . . . . 2 
2 . . . . . . . . . . . . . . 2 
2 . . . . . . . . . . . . . . 2 
2 . . . 2 2 2 . . 2 2 2 . . . 2 
2 . . . 2 . . . . . . 2 . . . 2 
2 . . . 2 . . 2 . . . 2 . . . 2 
2 . . . . . . . . . . . . . . 2 
2 . . . . . . . . . . . . . . 2 
2 . . . 2 . . . . . . 2 . . . 2 
2 . . . 2 . . . . . . 2 . . . 2 
2 . . . 2 2 2 . . 2 2 2 . . . 2 
2 . . . . . . . . . . . . . . 2 
2 . . . . . 2 . . . . . . . . 2 
2 . . . . . . . . . . . . . . 2 
2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 
`, [myTiles.transparency16,sprites.castle.tileGrass2,sprites.builtin.forestTiles0,sprites.builtin.forestTiles3,sprites.builtin.forestTiles1,sprites.builtin.forestTiles8,sprites.swamp.swampTile1], TileScale.Sixteen);
            case "level0":
            case "level2":return tiles.createTilemap(hex`1400140006060c0c0c060606060609060609060608080808060000000000000000000000000000000000000806000000000000000000000000000000000000080800000000000000000000000000000000000009080000000101010000010301000000000000000808000000030000000000000300000000000000080800000001000007000000020000000000000008060000000000000000000000000000000000000d060000000000000000000000000000000000000a060000000500000000000004000000000000000a090000000400000000000001000000000000000a080000000404010000030301000000000000000a080000000000000000000000000000000000000a080000000000070000000000000000000000000a060000000000000000000000000000000000000b060000000000000000000000000000000000000b080000000000000000000000000000000000000a080000000000000000000000000000000000000a080000000000000000000000000000000000000d080a09090909090a0a0a0909090a0a0a0a0a0a0a`, img`
22222222222222222222
2..................2
2..................2
2..................2
2...222..222.......2
2...2......2.......2
2...2..2...2.......2
2..................2
2..................2
2...2......2.......2
2...2......2.......2
2...222..222.......2
2..................2
2.....2............2
2..................2
2..................2
2..................2
2..................2
2..................2
22222222222222222222
`, [myTiles.transparency16,sprites.dungeon.floorDark0,sprites.dungeon.floorDark3,sprites.dungeon.floorDark1,sprites.dungeon.floorDarkDiamond,sprites.dungeon.floorDark5,sprites.dungeon.floorLight0,sprites.dungeon.greenOuterNorth2,sprites.dungeon.floorLight2,sprites.dungeon.floorLightMoss,sprites.dungeon.floorLight5,sprites.dungeon.floorMixed,sprites.dungeon.floorLight3,sprites.dungeon.floorLight1], TileScale.Sixteen);
        }
        return null;
    })

    helpers._registerFactory("tile", function(name: string) {
        switch(helpers.stringTrim(name)) {
            case "transparency16":return transparency16;
        }
        return null;
    })

}
// Auto-generated code. Do not edit.
