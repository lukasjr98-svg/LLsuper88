// Three.js Scene Setup
const canvas = document.getElementById('canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowShadowMap;
renderer.setClearColor(0x0a0e27);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(50, 50, 50);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
scene.add(directionalLight);

// Ground
const groundGeom = new THREE.PlaneGeometry(1000, 1000);
const groundMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a2e,
    metalness: 0.5,
    roughness: 0.7
});
const ground = new THREE.Mesh(groundGeom, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Game State
const gameState = {
    inBattle: false,
    playerTurn: false,
    selectedAbility: null,
    player: {
        level: 1,
        hp: 100,
        maxHp: 100,
        atk: 10,
        def: 5,
        spd: 8,
        exp: 0,
        position: new THREE.Vector3(-50, 5, 0),
        stunned: false,
        dodging: false,
        dodgeCooldown: 0
    },
    enemy: {
        level: 1,
        hp: 100,
        maxHp: 100,
        atk: 10,
        def: 5,
        spd: 8,
        position: new THREE.Vector3(50, 5, 0),
        stunned: false,
        actionCooldown: 0
    },
    abilityCooldowns: {
        fire: 0,
        tail: 3,
        roar: 5,
        heal: 4
    },
    battleLog: []
};

// Create Dragon Function
function createDragon(color, scale = 1) {
    const dragon = new THREE.Group();

    // Body
    const bodyGeom = new THREE.BoxGeometry(3 * scale, 2 * scale, 6 * scale);
    const bodyMat = new THREE.MeshStandardMaterial({
        color: color,
        metalness: 0.7,
        roughness: 0.3,
        emissive: color,
        emissiveIntensity: 0.3
    });
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    dragon.add(body);

    // Head
    const headGeom = new THREE.ConeGeometry(1.5 * scale, 2 * scale, 8);
    const headMat = new THREE.MeshStandardMaterial({
        color: color,
        metalness: 0.7,
        roughness: 0.3,
        emissive: color,
        emissiveIntensity: 0.3
    });
    const head = new THREE.Mesh(headGeom, headMat);
    head.position.z = 4 * scale;
    head.position.y = 0.5 * scale;
    head.castShadow = true;
    head.receiveShadow = true;
    dragon.add(head);

    // Eyes
    const eyeGeom = new THREE.SphereGeometry(0.3 * scale, 8, 8);
    const eyeMat = new THREE.MeshStandardMaterial({
        color: 0xffff00,
        emissive: 0xffff00,
        emissiveIntensity: 1
    });
    const leftEye = new THREE.Mesh(eyeGeom, eyeMat);
    leftEye.position.set(-0.5 * scale, 1.5 * scale, 4.5 * scale);
    leftEye.castShadow = true;
    dragon.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeom, eyeMat);
    rightEye.position.set(0.5 * scale, 1.5 * scale, 4.5 * scale);
    rightEye.castShadow = true;
    dragon.add(rightEye);

    // Wings
    const wingGeom = new THREE.BoxGeometry(0.5 * scale, 3 * scale, 4 * scale);
    const wingMat = new THREE.MeshStandardMaterial({
        color: color,
        metalness: 0.6,
        roughness: 0.4,
        emissive: color,
        emissiveIntensity: 0.2
    });
    const leftWing = new THREE.Mesh(wingGeom, wingMat);
    leftWing.position.set(-2 * scale, 1 * scale, 0);
    leftWing.rotation.z = Math.PI / 4;
    leftWing.castShadow = true;
    dragon.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeom, wingMat);
    rightWing.position.set(2 * scale, 1 * scale, 0);
    rightWing.rotation.z = -Math.PI / 4;
    rightWing.castShadow = true;
    dragon.add(rightWing);

    // Tail
    const tailGeom = new THREE.BoxGeometry(0.8 * scale, 0.8 * scale, 5 * scale);
    const tail = new THREE.Mesh(tailGeom, bodyMat);
    tail.position.set(0, 0, -3 * scale);
    tail.castShadow = true;
    tail.receiveShadow = true;
    dragon.add(tail);

    // Horns
    const hornGeom = new THREE.ConeGeometry(0.3 * scale, 2 * scale, 6);
    const hornMat = new THREE.MeshStandardMaterial({
        color: 0xff9900,
        metalness: 0.9,
        roughness: 0.1,
        emissive: 0xff9900,
        emissiveIntensity: 0.5
    });

    const leftHorn = new THREE.Mesh(hornGeom, hornMat);
    leftHorn.position.set(-1 * scale, 2 * scale, 4.5 * scale);
    leftHorn.rotation.z = Math.PI / 6;
    leftHorn.castShadow = true;
    dragon.add(leftHorn);

    const rightHorn = new THREE.Mesh(hornGeom, hornMat);
    rightHorn.position.set(1 * scale, 2 * scale, 4.5 * scale);
    rightHorn.rotation.z = -Math.PI / 6;
    rightHorn.castShadow = true;
    dragon.add(rightHorn);

    dragon.castShadow = true;
    return dragon;
}

// Create Dragons
const playerDragon = createDragon(0x00ff88);
playerDragon.position.copy(gameState.player.position);
scene.add(playerDragon);

const enemyDragon = createDragon(0xff0055);
enemyDragon.position.copy(gameState.enemy.position);
scene.add(enemyDragon);

// Particle Effects
function createParticles(position, color, count = 20) {
    const particles = new THREE.Group();
    for (let i = 0; i < count; i++) {
        const pGeom = new THREE.SphereGeometry(0.2, 4, 4);
        const pMat = new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 1
        });
        const particle = new THREE.Mesh(pGeom, pMat);
        particle.position.copy(position);
        particle.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 10,
            Math.random() * 10,
            (Math.random() - 0.5) * 10
        );
        particle.life = 1;
        particles.add(particle);
    }
    scene.add(particles);
    return particles;
}

// Input Handling
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    
    if (!gameState.inBattle) return;
    
    switch(e.key.toLowerCase()) {
        case 'q':
        case '1':
            castAbility('fire');
            break;
        case 'e':
        case '2':
            castAbility('tail');
            break;
        case 'r':
        case '3':
            castAbility('roar');
            break;
        case 'f':
        case '4':
            castAbility('heal');
            break;
        case ' ':
            if (gameState.inBattle) {
                dodge();
            }
            break;
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Ability Functions
function castAbility(ability) {
    if (!gameState.inBattle || gameState.player.stunned) return;
    if (gameState.abilityCooldowns[ability] > 0) return;

    const damage = calculateDamage(gameState.player, gameState.enemy);
    let actualDamage = damage;

    switch(ability) {
        case 'fire':
            actualDamage = Math.floor(damage * 1.2);
            addLog(`🔥 Player casts Fire Breath! Damage: ${actualDamage}`);
            createParticles(playerDragon.position, 0xff4400, 30);
            gameState.abilityCooldowns.fire = 2;
            break;
        case 'tail':
            actualDamage = Math.floor(damage * 1.5);
            gameState.enemy.stunned = true;
            gameState.enemy.stunTimer = 2;
            addLog(`🌪️ Player uses Tail Swipe! Damage: ${actualDamage}, Enemy Stunned!`);
            createParticles(enemyDragon.position, 0x00ffff, 25);
            gameState.abilityCooldowns.tail = 3;
            break;
        case 'roar':
            actualDamage = Math.floor(damage * 2);
            gameState.enemy.stunned = true;
            gameState.enemy.stunTimer = 3;
            addLog(`😤 Player casts Dragon Roar! Damage: ${actualDamage}, Enemy Stunned for 3s!`);
            createParticles(playerDragon.position, 0xffaa00, 40);
            gameState.abilityCooldowns.roar = 5;
            break;
        case 'heal':
            const healAmount = Math.floor(gameState.player.maxHp * 0.3);
            gameState.player.hp = Math.min(gameState.player.hp + healAmount, gameState.player.maxHp);
            actualDamage = 0;
            addLog(`💚 Player heals for ${healAmount} HP!`);
            createParticles(playerDragon.position, 0x00ff88, 20);
            gameState.abilityCooldowns.heal = 4;
            break;
    }

    if (actualDamage > 0) {
        gameState.enemy.hp = Math.max(0, gameState.enemy.hp - actualDamage);
    }

    updateUI();
    checkBattleEnd();
    
    if (gameState.inBattle && gameState.enemy.hp > 0) {
        gameState.enemy.actionCooldown = 2;
    }
}

function dodge() {
    if (!gameState.inBattle || gameState.player.stunned) return;
    if (gameState.player.dodgeCooldown > 0) return;

    gameState.player.dodging = true;
    gameState.player.dodgeCooldown = 3;
    addLog(`⚡ Player dodges incoming attacks!`);
    createParticles(playerDragon.position, 0x00ff88, 15);
    
    setTimeout(() => {
        gameState.player.dodging = false;
    }, 1000);
}

function calculateDamage(attacker, defender) {
    const baseDamage = attacker.atk * (1 + attacker.level * 0.1);
    const defense = defender.def * (1 + defender.level * 0.1);
    const damage = Math.max(1, baseDamage - defense * 0.5 + Math.random() * 5);
    return Math.floor(damage);
}

// Enemy AI
function enemyAction() {
    if (!gameState.inBattle || gameState.enemy.hp <= 0) return;
    if (gameState.enemy.stunned) {
        gameState.enemy.stunTimer--;
        if (gameState.enemy.stunTimer <= 0) {
            gameState.enemy.stunned = false;
        }
        return;
    }

    const abilities = ['fire', 'tail', 'roar', 'heal'];
    const choice = Math.random();
    
    if (gameState.enemy.hp < gameState.enemy.maxHp * 0.3 && choice > 0.6) {
        // Heal when low HP
        const healAmount = Math.floor(gameState.enemy.maxHp * 0.25);
        gameState.enemy.hp = Math.min(gameState.enemy.hp + healAmount, gameState.enemy.maxHp);
        addLog(`💚 Enemy heals for ${healAmount} HP!`);
        createParticles(enemyDragon.position, 0xff0055, 20);
    } else if (choice > 0.5) {
        // Use roar
        const damage = Math.floor(calculateDamage(gameState.enemy, gameState.player) * 1.8);
        if (!gameState.player.dodging) {
            gameState.player.hp = Math.max(0, gameState.player.hp - damage);
            gameState.player.stunned = true;
            gameState.player.stunTimer = 2;
            addLog(`😤 Enemy uses Dragon Roar! Damage: ${damage}, You're stunned!`);
        } else {
            addLog(`⚡ Enemy's Roar was dodged!`);
        }
        createParticles(enemyDragon.position, 0xff9900, 40);
    } else {
        // Basic attack
        const damage = calculateDamage(gameState.enemy, gameState.player);
        if (!gameState.player.dodging) {
            gameState.player.hp = Math.max(0, gameState.player.hp - damage);
            addLog(`🔥 Enemy attacks! Damage: ${damage}`);
        } else {
            addLog(`⚡ Enemy attack was dodged!`);
        }
        createParticles(playerDragon.position, 0xff4400, 25);
    }

    if (gameState.player.stunned) {
        gameState.player.stunTimer--;
        if (gameState.player.stunTimer <= 0) {
            gameState.player.stunned = false;
        }
    }

    updateUI();
    checkBattleEnd();
}

// Battle Flow
function startBattle() {
    gameState.inBattle = true;
    gameState.player.hp = gameState.player.maxHp;
    gameState.enemy.hp = gameState.enemy.maxHp;
    gameState.player.stunned = false;
    gameState.enemy.stunned = false;
    gameState.battleLog = [];
    gameState.abilityCooldowns = { fire: 0, tail: 3, roar: 5, heal: 4 };
    
    addLog('⚔️ BATTLE START!');
    document.getElementById('startBtn').style.display = 'none';
    updateUI();
}

function checkBattleEnd() {
    if (gameState.player.hp <= 0) {
        endBattle(false);
    } else if (gameState.enemy.hp <= 0) {
        endBattle(true);
    }
}

function endBattle(playerWon) {
    gameState.inBattle = false;
    
    if (playerWon) {
        const expReward = Math.floor(gameState.enemy.level * 50);
        gameState.player.exp += expReward;
        addLog(`🎉 VICTORY! Gained ${expReward} EXP!`);
        
        // Level up check
        const expNeeded = gameState.player.level * 100;
        if (gameState.player.exp >= expNeeded) {
            levelUp();
        }
    } else {
        addLog('💀 DEFEAT! Better luck next time!');
    }
    
    document.getElementById('startBtn').style.display = 'block';
    document.getElementById('statusText').innerHTML = playerWon ? '🎉 YOU WON!' : '💀 GAME OVER';
    updateUI();
}

function levelUp() {
    gameState.player.level++;
    gameState.player.maxHp += 20;
    gameState.player.hp = gameState.player.maxHp;
    gameState.player.atk += 5;
    gameState.player.def += 2;
    gameState.player.spd += 1;
    gameState.player.exp = 0;
    
    addLog(`⭐ LEVEL UP! You are now level ${gameState.player.level}!`);
    createParticles(playerDragon.position, 0xffaa00, 50);
}

// UI Updates
function updateUI() {
    document.getElementById('playerLevel').textContent = gameState.player.level;
    document.getElementById('playerAtk').textContent = gameState.player.atk;
    document.getElementById('playerDef').textContent = gameState.player.def;
    document.getElementById('playerSpd').textContent = gameState.player.spd;
    document.getElementById('playerExp').textContent = gameState.player.exp;
    document.getElementById('playerHp').textContent = `${gameState.player.hp}/${gameState.player.maxHp}`;
    document.getElementById('playerHpBar').style.width = `${(gameState.player.hp / gameState.player.maxHp) * 100}%`;

    document.getElementById('enemyLevel').textContent = gameState.enemy.level;
    document.getElementById('enemyAtk').textContent = gameState.enemy.atk;
    document.getElementById('enemyDef').textContent = gameState.enemy.def;
    document.getElementById('enemySpd').textContent = gameState.enemy.spd;
    document.getElementById('enemyHp').textContent = `${gameState.enemy.hp}/${gameState.enemy.maxHp}`;
    document.getElementById('enemyHpBar').style.width = `${(gameState.enemy.hp / gameState.enemy.maxHp) * 100}%`;

    // Update ability buttons
    const abilities = ['fire', 'tail', 'roar', 'heal'];
    abilities.forEach(ability => {
        const btn = document.getElementById(ability + 'Btn');
        btn.disabled = gameState.abilityCooldowns[ability] > 0 || !gameState.inBattle || gameState.player.stunned;
        if (gameState.abilityCooldowns[ability] > 0) {
            btn.textContent = ability.toUpperCase() + ` (${Math.ceil(gameState.abilityCooldowns[ability])}s)`;
        }
    });
}

function addLog(message) {
    gameState.battleLog.unshift(message);
    if (gameState.battleLog.length > 8) gameState.battleLog.pop();
    
    const log = document.getElementById('battleLog');
    log.innerHTML = gameState.battleLog.map(m => `<div class="log-entry">${m}</div>`).join('');
}

// Event Listeners
document.getElementById('startBtn').addEventListener('click', startBattle);

['fire', 'tail', 'roar', 'heal'].forEach(ability => {
    document.getElementById(ability + 'Btn').addEventListener('click', () => castAbility(ability));
});

// Camera and Movement
let cameraDistance = 15;
let cameraAngleX = 0;
let cameraAngleY = 0;

window.addEventListener('mousemove', (e) => {
    if (!gameState.inBattle) {
        cameraAngleY += e.movementX * 0.005;
        cameraAngleX -= e.movementY * 0.005;
        cameraAngleX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, cameraAngleX));
    }
});

window.addEventListener('wheel', (e) => {
    e.preventDefault();
    cameraDistance += e.deltaY * 0.01;
    cameraDistance = Math.max(5, Math.min(100, cameraDistance));
});

// Animation Loop
function animate() {
    requestAnimationFrame(animate);

    // Player movement
    if (!gameState.inBattle) {
        const speed = 0.3;
        if (keys['w']) gameState.player.position.z -= speed;
        if (keys['s']) gameState.player.position.z += speed;
        if (keys['a']) gameState.player.position.x -= speed;
        if (keys['d']) gameState.player.position.x += speed;
        if (keys[' ']) gameState.player.position.y += speed * 0.5;
        if (keys['shift']) gameState.player.position.y -= speed * 0.5;

        gameState.player.position.y = Math.max(1, gameState.player.position.y);
        playerDragon.position.copy(gameState.player.position);
    }

    // Battle logic
    if (gameState.inBattle) {
        gameState.enemy.actionCooldown--;
        if (gameState.enemy.actionCooldown <= 0 && gameState.enemy.hp > 0 && gameState.player.hp > 0) {
            enemyAction();
            gameState.enemy.actionCooldown = 3;
        }
    }

    // Update cooldowns
    for (let ability in gameState.abilityCooldowns) {
        if (gameState.abilityCooldowns[ability] > 0) {
            gameState.abilityCooldowns[ability] -= 0.016;
        }
    }

    if (gameState.player.dodgeCooldown > 0) {
        gameState.player.dodgeCooldown -= 0.016;
    }

    // Update particles
    scene.children.forEach(child => {
        if (child instanceof THREE.Group && child !== playerDragon && child !== enemyDragon) {
            child.children.forEach((particle, index) => {
                particle.position.add(particle.velocity.clone().multiplyScalar(0.016));
                particle.life -= 0.016;
                particle.material.opacity = particle.life;
                
                if (particle.life <= 0) {
                    child.remove(particle);
                }
            });
            
            if (child.children.length === 0) {
                scene.remove(child);
            }
        }
    });

    // Dragon animations
    playerDragon.rotation.y = Math.sin(Date.now() * 0.001) * 0.1;
    enemyDragon.rotation.y = Math.PI + Math.sin(Date.now() * 0.001) * 0.1;

    // Wings flap
    playerDragon.children.forEach(child => {
        if (child.geometry instanceof THREE.BoxGeometry && child.position.x !== 0) {
            child.rotation.z += Math.sin(Date.now() * 0.005) * 0.02;
        }
    });

    // Update camera
    const targetX = gameState.player.position.x + Math.sin(cameraAngleY) * cameraDistance * Math.cos(cameraAngleX);
    const targetY = gameState.player.position.y + 3 + Math.sin(cameraAngleX) * cameraDistance;
    const targetZ = gameState.player.position.z + Math.cos(cameraAngleY) * cameraDistance * Math.cos(cameraAngleX);

    camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.1);
    camera.lookAt(gameState.player.position.clone().add(new THREE.Vector3(0, 2, 0)));

    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
updateUI();
