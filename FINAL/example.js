
import * as THREE from 'three';

function main()
{

    const canvas = document.querySelector( '#c' );
    const renderer = new THREE.WebGLRenderer( { antialias: true, canvas } );

    const fov = 75;
    const aspect = 2;
    const near = 0.1;
    const far = 5;
    const camera = new THREE.PerspectiveCamera( fov, aspect, near, far );

    camera.position.z = 2;

    const scene = new THREE.Scene();

    const geometry = new THREE.BoxGeometry( 1, 1, 1 );

    const textureLoader = new THREE.TextureLoader();
    const floorTexture = textureLoader.load('/textures/groundTexture.png');

    function makeInstance( geometry, color, x ) 
    {

      const material = new THREE.MeshStandardMaterial({ map: floorTexture });
  
      const cube = new THREE.Mesh( geometry, material );
      scene.add( cube );
  
      cube.position.x = x;
  
      return cube;
  
    }

    const cubes = [
      makeInstance( geometry, 0x00ff00, 0 ),
		  makeInstance( geometry, 0xff0000, - 2 ),
		  makeInstance( geometry, 0x0000ff, 2 ),
    ];

    const color = 0xFFFFFF;
    const intensity = 3;
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(-1, 2, 4);
    scene.add(light);
    
    function resizeRendererToDisplaySize(renderer) {
      const canvas = renderer.domElement;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const needResize = canvas.width !== width || canvas.height !== height;
      if (needResize) {
        renderer.setSize(width, height, false);
      }
      return needResize;
    }

    function render( time ) 
    {
      time *= 0.001; // convert time to seconds

      if (resizeRendererToDisplaySize(renderer)) 
      {
        const canvas = renderer.domElement;
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
      }
  
      cubes.forEach( ( cube, ndx ) => {
  
        const speed = 1 + ndx * .1;
        const rot = time * speed;
        cube.rotation.x = rot;
        cube.rotation.y = rot;
  
      } );
  
      renderer.render( scene, camera );
  
      requestAnimationFrame( render );
  
    }
  
    requestAnimationFrame( render );
}

main();
                