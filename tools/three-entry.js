/* What the site uses from three.js. Rebuild vendor/three.custom.min.js after changing this list:
     npm i --no-save three@0.188.0 esbuild
     npx esbuild tools/three-entry.js --bundle --minify --format=esm --legal-comments=none --outfile=vendor/three.custom.min.js */
export {
    BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry,
    DirectionalLight, DoubleSide, ExtrudeGeometry, Group, HemisphereLight, InstancedMesh, LatheGeometry, Mesh,
    MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
    PMREMGenerator, Quaternion, Scene, ShadowMaterial, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry,
    Vector2, Vector3, WebGLRenderer,
} from 'three';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
