
import * as THREE from 'three';

function main()
{

    const canvas = document.querySelector( '#c' );
    const renderer = new THREE.WebGLRenderer( { antialias: true, canvas } );
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const fov = 75;
    const aspect = 2;
    const near = 0.1;
    const far = 5;
    const camera = new THREE.PerspectiveCamera( fov, aspect, near, far );

    camera.position.z = 2;
    camera.position.y = .2;

    camera.rotation.x = -.2

    const scene = new THREE.Scene();
    const textureLoader = new THREE.TextureLoader();

    //GEOMETRY
    const floorGeometry = new THREE.BoxGeometry( 20, .2, 5 );
    const backgroundGeometry = new THREE.BoxGeometry( 15, 10, .5 );

      //scenerock
    const sceneRockGeometry1 = new THREE.BoxGeometry( .55, .6, .3 );
    const sceneRockGeometry2 = new THREE.DodecahedronGeometry(.5, 0);
    const sceneRockGeometry3 = new THREE.BoxGeometry( 1, .16, .299 );
    const sceneRockGeometry4 = new THREE.DodecahedronGeometry(.9, 0);

    const foregroundRockGeometry = new THREE.CapsuleGeometry( .2, .05, 4, 8 ); 
    const smallRockGeometry = new THREE.DodecahedronGeometry(.1, 0);
    const smallRockGeometry2 = new THREE.DodecahedronGeometry(.05, 0);
    const smallRockGeometry3 = new THREE.DodecahedronGeometry(.07, 0);

    const doodlebobGeometry = new THREE.BoxGeometry( .3, .4, .1 );

    const doodlebobArmGeometry = new THREE.BoxGeometry( .2, .02, .03 );
    const spongebobLimbGeometry = new THREE.CylinderGeometry( .01, .01, .1, 32 );
    const spongebobLegGeometry = new THREE.CylinderGeometry( .01, .01, .2, 32 );
    const spongebobHandGeometry = new THREE.SphereGeometry( .02, 32, 16 );
    const spongebobFootGeometry = new THREE.BoxGeometry( .05, .05, .1 );

    const patrickBodyGeometry = new THREE.CylinderGeometry( .02, .1, .6, 64 );
    const patrickArmGeometry = new THREE.CylinderGeometry( .04, .02, .3, 64 );
    const patrickEyeGeometry = new THREE.CapsuleGeometry( .02, .02, 4, 8 ); 
    const patrickPupilGeometry = new THREE.CapsuleGeometry( .005, .005, 4, 8 ); 
    const patrickPantsGeometry = new THREE.CylinderGeometry( .02, .1, .4, 64 );

    const plant1Geometry = new THREE.CylinderGeometry( .04, .02, .2, 64 );


    


    //TEXTURES
    const floorTexture = textureLoader.load('/textures/groundTexture.png');
    floorTexture.wrapS = THREE.RepeatWrapping;
    floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(10, 10);

    const sceneRockTexture = textureLoader.load('/textures/sceneRockTexture.png');
    sceneRockTexture.wrapS = THREE.RepeatWrapping;
    sceneRockTexture.wrapR = THREE.RepeatWrapping;
    sceneRockTexture.wrapT = THREE.RepeatWrapping;
    sceneRockTexture.repeat.set(3, 3, 3);

    const backgroundTexture = textureLoader.load('/textures/backgroundTexture.png');

    const foregroundRockTexture = textureLoader.load('/textures/foregroundRockTexture.png');
    foregroundRockTexture.wrapS = THREE.RepeatWrapping;
    foregroundRockTexture.wrapR = THREE.RepeatWrapping;
    foregroundRockTexture.wrapT = THREE.RepeatWrapping;
    foregroundRockTexture.repeat.set(3, 3, 3);

    const doodlebobTexture = textureLoader.load('/textures/doodlebob.png');

    const spongebobTexture = textureLoader.load('/textures/spongebob.jpg');
    const spongebobArmTexture = textureLoader.load('/textures/spongebobArm.jpg');
    const spongebobLegTexture = textureLoader.load('/textures/spongebobLeg.png');

    const patrickBodyTexture = textureLoader.load('/textures/patrick.png');
    const patrickPantsTexture = textureLoader.load('/textures/patrickPants.png');

    const plantTexture = textureLoader.load('/textures/plantTexture.png');
    plantTexture.wrapS = THREE.RepeatWrapping;
    plantTexture.wrapR = THREE.RepeatWrapping;
    plantTexture.wrapT = THREE.RepeatWrapping;
    plantTexture.repeat.set(2, 2, 2);

    //MATERIALS
    const floorMaterial = new THREE.MeshStandardMaterial({ map: floorTexture });
    const sceneRockMaterial = new THREE.MeshStandardMaterial({ map: sceneRockTexture });
    const backgroundMaterial = new THREE.MeshStandardMaterial({ map: backgroundTexture });
    const foregroundRockMaterial = new THREE.MeshStandardMaterial({ map: foregroundRockTexture });
    const doodlebobMaterial = new THREE.MeshStandardMaterial({ map: doodlebobTexture });
    const spongebobMaterial = new THREE.MeshStandardMaterial({ map: spongebobTexture });
    const spongebobArmMaterial = new THREE.MeshStandardMaterial({ map: spongebobArmTexture });
    const spongebobLegMaterial = new THREE.MeshStandardMaterial({ map: spongebobLegTexture });
    const patrickBodyMaterial = new THREE.MeshStandardMaterial({ map: patrickBodyTexture });
    const patrickPantsMaterial = new THREE.MeshStandardMaterial({ map: patrickPantsTexture });
    const plantMaterial = new THREE.MeshStandardMaterial({ map: plantTexture });
    

    const blackMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const whiteMaterial = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });

    function makeInstance( geometry, material, x, y, z ) 
    {
      const cube = new THREE.Mesh( geometry, material );
      scene.add( cube );
  
      cube.position.x = x;
      cube.position.y = y;
      cube.position.z = z;
  
      return cube;
  
    }

    //instances
    const floor = makeInstance( floorGeometry, floorMaterial, 0, -.5, 0 )
    makeInstance( backgroundGeometry, backgroundMaterial, 0, 0, -3 )

    floor.receiveShadow = true;

    const sceneRock1 = makeInstance( sceneRockGeometry1, sceneRockMaterial, -.22, -.1, .5 );
    const sceneRock2 = makeInstance( sceneRockGeometry2, sceneRockMaterial, -.34, -.2, .6 );
    const sceneRock3 = makeInstance( sceneRockGeometry3, sceneRockMaterial, 0, .12, .5 );
    const sceneRock5 = makeInstance( sceneRockGeometry4, sceneRockMaterial, 1.18, -.2, .5 );

    sceneRock2.castShadow = true;


    sceneRock2.rotation.z = .5;
    sceneRock2.rotation.y = -.05;

    sceneRock5.rotation.z = .57;

    const foreGroundRock = makeInstance( foregroundRockGeometry, foregroundRockMaterial, .5, -.3, 1.7 );
    const foreGroundRock2 = makeInstance( foregroundRockGeometry, foregroundRockMaterial, -.5, -.5, 1 );

    foreGroundRock.castShadow = true;
    foreGroundRock2.castShadow = true;

    foreGroundRock.rotation.z = 1.6;

    const doodlebob = makeInstance( doodlebobGeometry, doodlebobMaterial, -.18, -.1, 1.1 );
    doodlebob.rotation.x = -.1;
    doodlebob.rotation.y = .05;

    const doodlebobLeft = makeInstance( doodlebobArmGeometry, blackMaterial, -.04, 0.15, 1.1 );
    const doodlebobRight = makeInstance( doodlebobArmGeometry, blackMaterial, -.35, 0.15, 1.1 );
    const doodlebobLLeg = makeInstance( doodlebobArmGeometry, blackMaterial, -.1, -.4, 1.13 );
    const doodlebobRLeg = makeInstance( doodlebobArmGeometry, blackMaterial, -.29, -.4, 1.13 );
    
    doodlebobLeft.castShadow = true;
    doodlebobRight.castShadow = true;
    doodlebobLLeg.castShadow = true;
    doodlebobRLeg.castShadow = true;

    doodlebobLeft.rotation.z = 1.5;
    doodlebobRight.rotation.z = 1.8;
    doodlebobLLeg.rotation.z = 1.5;
    doodlebobRLeg.rotation.z = 1.5;

    const spongebob = makeInstance( doodlebobGeometry, spongebobMaterial, -.22, .35, 1.1 );
    const spongebobRArm = makeInstance( spongebobLimbGeometry, spongebobArmMaterial, -.16, .18, 1.1 );
    const spongebobLArm = makeInstance( spongebobLimbGeometry, spongebobArmMaterial, -.16, .55, 1.1 );
    const spongebobRLeg = makeInstance( spongebobLegGeometry, spongebobLegMaterial, .05, .3, 1.1 );
    const spongebobLLeg = makeInstance( spongebobLegGeometry, spongebobLegMaterial, .05, .45, 1.1 );
    const spongebobLHand = makeInstance( spongebobHandGeometry, spongebobArmMaterial, -.18, .58, 1.1 );
    const spongebobRHand = makeInstance( spongebobHandGeometry, spongebobArmMaterial, -.18, .15, 1.1 );
    const spongebobRFoot = makeInstance( spongebobFootGeometry, blackMaterial, .14, .3, 1.12 );
    const spongebobLFoot = makeInstance( spongebobFootGeometry, blackMaterial, .14, .45, 1.12 );
    spongebob.rotation.z = 1.6;
    spongebobRArm.rotation.z = -0.7;
    spongebobLArm.rotation.z = -2.5;

    spongebobRLeg.rotation.z = 1.6;
    spongebobLLeg.rotation.z = 1.6;

    const patrickBody = makeInstance( patrickBodyGeometry, patrickBodyMaterial, .6, 0, 1.5 );
    const patrickLArm = makeInstance( patrickArmGeometry, patrickBodyMaterial, .65, 0, 1.54 );
    const patrickRArm = makeInstance( patrickArmGeometry, patrickBodyMaterial, .58, 0, 1.45 );
    const patrickLEye = makeInstance( patrickEyeGeometry, whiteMaterial, .58, .2, 1.5 );
    const patrickREye = makeInstance( patrickEyeGeometry, whiteMaterial, .595, .2, 1.52 );
    const patrickLPupil = makeInstance( patrickPupilGeometry, blackMaterial, .575, .21, 1.53 );
    const patrickRPupil = makeInstance( patrickPupilGeometry, blackMaterial, .495, .21, 1.56 );
    const patrickPants = makeInstance( patrickPantsGeometry, patrickPantsMaterial, .6, 0, 1.5 );

    patrickLArm.rotation.z = .3;
    patrickLArm.rotation.x = -.3;

    patrickRArm.rotation.z = -.3;
    patrickRArm.rotation.x = .3;

    const plant1 = makeInstance( plant1Geometry, plantMaterial, -.55, .1, .92 );
    const plant2 = makeInstance( plant1Geometry, plantMaterial, -.5, .1, .9 );
    const plant3 = makeInstance( plant1Geometry, plantMaterial, .5, -.1, 1.63 );

    plant1.castShadow = true;
    plant2.castShadow = true;
    plant3.castShadow = true;

    plant1.rotation.z = .4;
    plant1.rotation.y = .9;

    plant2.rotation.y = .7;

    const smallRock1 = makeInstance( smallRockGeometry, sceneRockMaterial, .2, -.4, .9 );
    const smallRock2 = makeInstance( smallRockGeometry2, sceneRockMaterial, .4, -.4, 1 );
    const smallRock3 = makeInstance( smallRockGeometry3, sceneRockMaterial, .2, -.4, 1.15 );
    const smallRock4 = makeInstance( smallRockGeometry2, sceneRockMaterial, 0, -.4, 1.1 );

    smallRock1.castShadow = true;
    smallRock2.castShadow = true;
    smallRock3.castShadow = true;
    smallRock4.castShadow = true;

    

    smallRock1.rotation.x = 1.3;
    smallRock2.rotation.y = 1.3;
    smallRock3.rotation.z = .7;
    smallRock4.rotation.y = 1.3;


    


    const color = 0xFFFFFF;
    const intensity = 3;
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(-4, 2, 2);
    light.castShadow = true;

    light.shadow.mapSize.width = 512; // default
    light.shadow.mapSize.height = 512; // default
    light.shadow.camera.near = 0.5; // default
    light.shadow.camera.far = 500; // default


    scene.add(light);

    //const lightHelper = new THREE.CameraHelper(light.shadow.camera);
    //scene.add(lightHelper);
    
    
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

  
      renderer.render( scene, camera );
  
      requestAnimationFrame( render );
  
    }
  
    requestAnimationFrame( render );
}

main();
                