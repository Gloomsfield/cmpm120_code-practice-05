class Overworld extends Phaser.Scene {
    constructor() {
        super('overworldScene')
    }

    init() {
        this.VEL = 100  // slime velocity constant
    }

    preload() {
        this.load.path = './assets/'
        this.load.spritesheet('slime', 'slime.png', {
            frameWidth: 16,
            frameHeight: 16
        })

		this.load.image('tileset_image', 'tileset.png');
		this.load.tilemapTiledJSON('overworld_tilemap', 'overworld.json');
    }

    create() {
		const map = this.add.tilemap('overworld_tilemap');
		const tileset = map.addTilesetImage('tileset', 'tileset_image');
		const bg_layer = map.createLayer('Background', tileset, 0.0, 0.0);
		const terrain_layer = map.createLayer('Terrain', tileset, 0.0, 0.0);
		const tree_layer = map.createLayer('Trees', tileset, 0.0, 0.0);

        // add slime
		const slime_spawn = map.findObject('Spawns', (properties) => {
			return (properties.name === 'slime_spawn');
		});

        this.slime = this.physics.add.sprite(slime_spawn.x, slime_spawn.y, 'slime', 0)
        this.slime.body.setCollideWorldBounds(true)

        // slime animation
		this.anims.create({
			key: 'jiggle',
			framerate: 8,
			repeat: -1,
			frames: this.anims.generateFrameNumbers('slime', {
				startFrame: 0,
				endFrame: 1,
			}),
		});

		this.slime.play('jiggle');

		this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
		this.cameras.main.startFollow(this.slime, true, 0.1, 0.1);

		this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

		terrain_layer.setCollisionByProperty({ collides: true });
		tree_layer.setCollisionByProperty({ collides: true });

		this.physics.add.collider(this.slime, terrain_layer);
		this.physics.add.collider(this.slime, tree_layer);

        // input
        this.cursors = this.input.keyboard.createCursorKeys()
    }

    update() {
        // slime movement
        this.direction = new Phaser.Math.Vector2(0)
        if(this.cursors.left.isDown) {
            this.direction.x = -1
        } else if(this.cursors.right.isDown) {
            this.direction.x = 1
        }

        if(this.cursors.up.isDown) {
            this.direction.y = -1
        } else if(this.cursors.down.isDown) {
            this.direction.y = 1
        }

        this.direction.normalize()
        this.slime.setVelocity(this.VEL * this.direction.x, this.VEL * this.direction.y)
    }
}
