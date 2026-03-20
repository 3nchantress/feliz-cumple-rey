// Wait for DOM
document.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
});

// Navigation functions
function hideAllSections() {
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.section').forEach(sec => sec.classList.add('hidden'));
}

function showSection(id) {
    hideAllSections();
    const section = document.getElementById(id);
    section.classList.remove('hidden');
    // Force reflow for animation
    void section.offsetWidth; 
    section.classList.add('active');
}

function playMusic() {
    const audio = document.getElementById('bg-music');
    // We attempt to play, some browsers require user interaction which is already fulfilled by button click
    audio.play().catch(e => console.log("Audio play prevented:", e));
}

let memoryConfettiInterval;

function startConfettiRain() {
    if (memoryConfettiInterval) clearInterval(memoryConfettiInterval);
    memoryConfettiInterval = setInterval(function() {
        confetti({
            particleCount: 5,
            startVelocity: -5,
            gravity: 0.5,
            spread: 360,
            ticks: 300,
            origin: {
                x: Math.random(),
                y: -0.1
            },
            colors: ['#ff3366', '#ffd700', '#ffffff', '#4fd1c5', '#ff9f1c'],
            zIndex: 100
        });
    }, 250);
}

function stopConfettiRain() {
    if (memoryConfettiInterval) clearInterval(memoryConfettiInterval);
}

// Button Handlers
function openGifts() {
    playMusic();
    fireConfetti();
    setTimeout(() => {
        showSection('carta');
    }, 800);
}

function openMemories() {
    playMusic();
    showSection('recuerdos');
    startConfettiRain();
}

function goHome() {
    stopConfettiRain();
    showSection('inicio');
}

// Envelope Interaction
function toggleEnvelope() {
    const wrapper = document.querySelector('.envelope-wrapper');
    wrapper.classList.toggle('open');
    if (wrapper.classList.contains('open')) {
        fireSmallConfetti();
    }
}

// Confetti Effects
function fireConfetti() {
    var duration = 3000;
    var animationEnd = Date.now() + duration;
    var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    var interval = setInterval(function() {
        var timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        var particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
}

function fireSmallConfetti() {
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff3366', '#ffd700', '#ffffff']
    });
}

// Setup Three.js 3D Background
function initThreeJS() {
    const canvas = document.getElementById('threejs-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    
    // Camera
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 50;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    canvas.appendChild(renderer.domElement);

    // Particles (Stars/Dust effect)
    const geometry = new THREE.BufferGeometry();
    const particlesCount = 400;
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);

    const colorPalettes = [
        new THREE.Color('#ff3366'),
        new THREE.Color('#ffd700'),
        new THREE.Color('#ffffff'),
        new THREE.Color('#4fd1c5')
    ];

    for(let i = 0; i < particlesCount * 3; i+=3) {
        posArray[i] = (Math.random() - 0.5) * 150; // x
        posArray[i+1] = (Math.random() - 0.5) * 150; // y
        posArray[i+2] = (Math.random() - 0.5) * 100; // z

        const randomColor = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];
        colorsArray[i] = randomColor.r;
        colorsArray[i+1] = randomColor.g;
        colorsArray[i+2] = randomColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    const material = new THREE.PointsMaterial({
        size: 0.6,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(geometry, material);
    scene.add(particlesMesh);

    // Balloons (Simple Spheres)
    const balloons = [];
    const balloonGeometry = new THREE.SphereGeometry(2.5, 32, 32); /* Globos más grandes */
    
    for(let i=0; i<20; i++) { /* Más globos (20 en lugar de 8) */
        const mat = new THREE.MeshPhongMaterial({ 
            color: colorPalettes[i % colorPalettes.length],
            shininess: 100,
            transparent: true,
            opacity: 0.9
        });
        const mesh = new THREE.Mesh(balloonGeometry, mat);
        
        mesh.position.x = (Math.random() - 0.5) * 60;
        mesh.position.y = -50 - Math.random() * 50;
        mesh.position.z = (Math.random() - 0.5) * 40 - 10;
        
        // Custom properties for animation
        mesh.userData = {
            speedY: Math.random() * 0.05 + 0.02,
            speedX: (Math.random() - 0.5) * 0.02,
            offset: Math.random() * Math.PI * 2
        };

        scene.add(mesh);
        balloons.push(mesh);
    }

    // Light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xffffff, 1);
    pointLight.position.set(10, 10, 20);
    scene.add(pointLight);

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Animation Loop
    let clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        // Rotate particles slowly
        particlesMesh.rotation.y = elapsedTime * 0.05;
        particlesMesh.rotation.x = elapsedTime * 0.02;

        // Float balloons upward
        balloons.forEach(balloon => {
            balloon.position.y += balloon.userData.speedY;
            balloon.position.x += Math.sin(elapsedTime + balloon.userData.offset) * 0.05;
            
            // Loop balloons back to bottom when they go too high
            if(balloon.position.y > 60) {
                balloon.position.y = -60;
                balloon.position.x = (Math.random() - 0.5) * 60;
            }
        });

        renderer.render(scene, camera);
    }
    
    animate();
}
