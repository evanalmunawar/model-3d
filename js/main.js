(function (K) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  document.body.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(K.config.latar);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 8000);
  const ukur = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', ukur); ukur();

  K.layers.forEach(l => {
    const obj = l.buat();
    scene.add(obj);
    const label = document.createElement('label');
    const cek = document.createElement('input');
    cek.type = 'checkbox'; cek.checked = true;
    cek.onchange = () => obj.visible = cek.checked;
    label.append(cek, ' ' + l.nama);
    document.getElementById('panel').append(label);
  });

  const update = K.kontrol(camera, renderer.domElement);
  const jam = new THREE.Clock();
  renderer.setAnimationLoop(() => { update(Math.min(jam.getDelta(), 0.1)); renderer.render(scene, camera); });
})(window.Kota);
