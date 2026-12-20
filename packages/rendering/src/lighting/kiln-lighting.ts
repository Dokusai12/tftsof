import {
  AmbientLight,
  Color,
  DirectionalLight,
  HemisphereLight,
  PointLight,
  Scene,
  type Light,
} from "three";

export interface KilnLightingRig {
  readonly lights: readonly Light[];
  readonly key: DirectionalLight;
  readonly well: PointLight;
}

export function createKilnLighting(scene: Scene): KilnLightingRig {
  const ambient = new AmbientLight(new Color("#6a4a38"), 0.28);
  const hemi = new HemisphereLight(new Color("#f0c9a0"), new Color("#1a100c"), 0.55);
  const key = new DirectionalLight(new Color("#ffd2a0"), 1.55);
  key.position.set(7.5, 16, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 48;
  key.shadow.camera.left = -18;
  key.shadow.camera.right = 18;
  key.shadow.camera.top = 18;
  key.shadow.camera.bottom = -18;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.03;

  const fill = new DirectionalLight(new Color("#7ea0b8"), 0.38);
  fill.position.set(-9, 8, -4);

  const rim = new DirectionalLight(new Color("#ff8a4a"), 0.42);
  rim.position.set(-2, 6, -12);

  const well = new PointLight(new Color("#ff6a28"), 2.4, 22, 1.6);
  well.position.set(5.2, 1.4, 3.4);

  const lights = [ambient, hemi, key, fill, rim, well] as const;
  for (const light of lights) {
    scene.add(light);
  }
  return { lights, key, well };
}

export function retargetWellLight(well: PointLight, x: number, z: number): void {
  well.position.set(x, 1.35, z);
}
