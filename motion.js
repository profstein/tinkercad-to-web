// Try changing these values, then refresh the page.
const modelURL = 'model.glb';
const spin = 0.38;        // radians per second
const floatHeight = 0.12;
const revealSeconds = 3;

const find = selector => document.querySelector(selector);
const viewer = find('#scene');
const message = find('#status');
const play = find('#play');
const speed = find('#speed');
const modes = document.querySelectorAll('.modes button');
let mode = 0;
let time = 0;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

function showPlayState() {
  play.textContent = playing ? 'Pause' : 'Play';
}
showPlayState();
play.onclick = () => {
  playing = !playing;
  showPlayState();
};
speed.oninput = () => find('output').textContent = speed.value + '×';
modes.forEach((button, index) => {
  button.onclick = () => {
    mode = index;
    time = 0;
    playing = true;
    showPlayState();
    modes.forEach(item => item.setAttribute('aria-pressed', item === button));
    find('#progress').hidden = mode !== 2;
  };
});

async function start() {
  const { renderer, controls, surfaces, triangles, pivot, cut, size, factor, render } =
    await createModelScene(viewer, modelURL, true);
  find('#reset').onclick = () => controls.reset();
  find('#color').onclick = event => {
    const button = event.currentTarget;
    const flat = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', flat);
    for (const surface of surfaces) {
      surface.part.material = flat ? surface.flat : surface.original;
    }
  };
  find('#stats').textContent = triangles.toLocaleString('en-US') + ' triangles';
  message.hidden = true;

  // Each frame starts with a neutral pose, then applies one motion.
  const clock = new THREE.Clock();
  function animate() {
    const seconds = Math.min(clock.getDelta(), 0.1);
    if (playing) time += seconds * Number(speed.value);
    pivot.position.y = 0;
    pivot.rotation.y = 0;
    cut.constant = 2;

    if (mode === 0) {
      pivot.rotation.y = time * spin;
    } else if (mode === 1) {
      pivot.position.y = Math.sin(time * 2) * floatHeight;
      pivot.rotation.y = Math.sin(time) * 0.45;
    } else {
      // Simulated progress with a one-second hold at the end.
      const progress = Math.min(1, (time % (revealSeconds + 1)) / revealSeconds);
      cut.constant = (progress - 0.5) * size.y * factor + 0.001;
      find('progress').value = progress;
      find('#progress span').textContent = Math.floor(progress * 100) + '%';
    }
    render();
  }
  renderer.setAnimationLoop(animate);
}
start().catch(error => {
  console.error(error);
  message.textContent = 'Could not display the model. Check WebGL 2 and the GLB path, or try a local web server.';
});
