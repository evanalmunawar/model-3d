(function (K) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  document.body.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(K.config.latar);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 8000);
  const ukur = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', ukur); ukur();

  scene.fog = new THREE.Fog(K.config.latar, 900, 3200);
  const sekitar = new THREE.HemisphereLight(0xffffff, 0x77705f, 0.75);
  scene.add(sekitar);
  const matahari = new THREE.DirectionalLight(0xfff2d8, 0.55);
  matahari.position.set(0.6, 1, 0.35);
  scene.add(matahari);
  const tanah = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshLambertMaterial({ color: K.config.tanah }));
  tanah.rotation.x = -Math.PI / 2;
  tanah.position.y = -0.1;
  scene.add(tanah);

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
  const waktu = K.waktu(scene, sekitar, matahari);
  const jam = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(jam.getDelta(), 0.1);
    update(dt); waktu(dt); K.perbarui.forEach(f => f(dt)); renderer.render(scene, camera);
  });
})(window.Kota);
