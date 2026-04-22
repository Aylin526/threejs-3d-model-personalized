console.log("🔥 MAIN FUNCIONANDO");

// =============================
let camera, scene, renderer;
let object, mixer;
let actions = {}, activeAction, previousAction;

const clock = new THREE.Clock();

// 🎮 Animaciones
const animationsList = [
    { name: "mma_kick", key: "1" },
    { name: "death_right", key: "2" },
    { name: "crouch_walk", key: "3" },
    { name: "jump_pushup", key: "4" },
    { name: "drunk_walk", key: "5" }
];

init();

// =============================
function init() {

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    camera = new THREE.PerspectiveCamera(45, window.innerWidth/window.innerHeight, 1, 2000);
    camera.position.set(0,120,300);

    renderer = new THREE.WebGLRenderer({ antialias:true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(0,50,0);
    controls.update();

    const light = new THREE.HemisphereLight(0xffffff,0x444444,2);
    scene.add(light);

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(2000,2000),
        new THREE.MeshPhongMaterial({ color:0x999999 })
    );
    floor.rotation.x = -Math.PI/2;
    scene.add(floor);

    scene.add(new THREE.GridHelper(2000,20));

    loadCharacter();

    window.addEventListener("keydown", onKeyDown);

    animate();
}

// =============================
function loadCharacter() {

    const loader = new THREE.FBXLoader();

    loader.load(
        'assets/jsm/models/fbx/Dying.fbx', // 👈 SIN ./ (IMPORTANTE)

        function (model) {
            console.log("✅ MODELO CARGADO");

            object = model;

            object.scale.set(10,10,10);
            object.position.set(0,0,0);

            scene.add(object);
        },

        function (xhr) {
            console.log("Cargando modelo:", xhr.loaded);
        },

        function (error) {
            console.error("❌ ERROR REAL:", error);
        }
    );

}

// =============================
function loadAnimations() {

    const loader = new THREE.FBXLoader();

    animationsList.forEach(anim => {

        loader.load(`./assets/jsm/models/fbx/${anim.name}.fbx`, (a) => {

            console.log("📦 Archivo cargado:", anim.name);
            console.log(a);

            if (!a.animations || a.animations.length === 0) {
                console.error("❌ NO trae animación:", anim.name);
                return;
            }

            const clip = a.animations[0];
            const action = mixer.clipAction(clip);

            actions[anim.name] = action;

            console.log("✅ Animación lista:", anim.name);

        });

    });

}

// =============================
function onKeyDown(e) {

    const anim = animationsList.find(a => a.key === e.key);

    if (anim) {
        playAnimation(anim.name);
    }

}
// =============================
function playAnimation(name) {

    if (!actions[name]) {
        console.warn("⚠️ Animación aún no cargada:", name);
        return;
    }

    previousAction = activeAction;
    activeAction = actions[name];

    if (previousAction !== activeAction) {

        if (previousAction) {
            previousAction.fadeOut(0.5);
        }

        activeAction
            .reset()
            .setEffectiveTimeScale(1)
            .setEffectiveWeight(1)
            .fadeIn(0.5)
            .play();

    }

}

// =============================
function animate() {

    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    if (mixer) mixer.update(delta);

    renderer.render(scene, camera);
}