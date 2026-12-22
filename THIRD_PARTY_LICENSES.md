# Third-party licenses

Showroom is MIT licensed (see [LICENSE](LICENSE)). It ships or builds on the following third-party work.

## 3D models and lighting

| Assets                                                                                                                                              | Source                              | License | Notice                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------- | ---------------------------------------------------------- |
| Twenty furniture and decor models (`models/*.glb`), two HDRIs (`env/*.hdr`) and the floor and wall textures (`textures/floor-*`, `textures/wall-*`) | [Poly Haven](https://polyhaven.com) | CC0 1.0 | [licenses/poly-haven-CC0.txt](licenses/poly-haven-CC0.txt) |

The models were re-encoded with glTF-Transform (meshopt compression, WebP textures) by `scripts/optimize-models.mjs`, which downloads them from the Poly Haven API.

## Bundled into the site

| Project                                                                                                           | License                   | Notice                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [three.js](https://threejs.org)                                                                                   | MIT                       | [licenses/three-MIT.txt](licenses/three-MIT.txt)                                                                 |
| [Angular Three](https://angularthree.org) (`angular-three`, `angular-three-soba`, `angular-three-postprocessing`) | MIT                       | [github.com/angular-threejs/angular-three](https://github.com/angular-threejs/angular-three/blob/main/LICENSE)   |
| [ngxtension](https://ngxtension.dev)                                                                              | MIT                       | [github.com/ngxtension/ngxtension-platform](https://github.com/ngxtension/ngxtension-platform/blob/main/LICENSE) |
| [three-stdlib](https://github.com/pmndrs/three-stdlib)                                                            | MIT                       | [github.com/pmndrs/three-stdlib](https://github.com/pmndrs/three-stdlib/blob/main/LICENSE)                       |
| [postprocessing](https://github.com/pmndrs/postprocessing)                                                        | Zlib                      | [github.com/pmndrs/postprocessing](https://github.com/pmndrs/postprocessing/blob/main/LICENSE.md)                |
| [N8AO](https://github.com/N8python/n8ao) (its `package.json` says ISC; its `LICENSE` is CC0)                      | CC0 1.0                   | [github.com/N8python/n8ao](https://github.com/N8python/n8ao/blob/master/LICENSE)                                 |
| [camera-controls](https://github.com/yomotsu/camera-controls)                                                     | MIT                       | [github.com/yomotsu/camera-controls](https://github.com/yomotsu/camera-controls/blob/dev/LICENSE)                |
| [maath](https://github.com/pmndrs/math)                                                                           | MIT                       | [github.com/pmndrs/math](https://github.com/pmndrs/math/blob/main/LICENSE)                                       |
| [fflate](https://github.com/101arrowz/fflate)                                                                     | MIT                       | [github.com/101arrowz/fflate](https://github.com/101arrowz/fflate/blob/master/LICENSE)                           |
| [gainmap-js](https://github.com/MONOGRID/gainmap-js) (`@monogrid/gainmap-js`)                                     | MIT                       | [github.com/MONOGRID/gainmap-js](https://github.com/MONOGRID/gainmap-js/blob/main/LICENSE)                       |
| [Fraunces](https://github.com/undercasetype/Fraunces) (via `@fontsource/fraunces`)                                | SIL Open Font License 1.1 | [licenses/fraunces-OFL.txt](licenses/fraunces-OFL.txt)                                                           |
| [Inter](https://rsms.me/inter/) (via `@fontsource-variable/inter`)                                                | SIL Open Font License 1.1 | [licenses/inter-OFL.txt](licenses/inter-OFL.txt)                                                                 |
| [tectra](https://tectra-ng.com) (`@tectra-ng/*`)                                                                  | MIT                       | [github.com/kulakovskyi/tectra-ng](https://github.com/kulakovskyi/tectra-ng/blob/main/LICENSE)                   |
| [Angular](https://angular.dev) (`@angular/*`)                                                                     | MIT                       | [angular.dev/license](https://angular.dev/license)                                                               |
| [RxJS](https://rxjs.dev)                                                                                          | Apache 2.0                | [github.com/ReactiveX/rxjs](https://github.com/ReactiveX/rxjs/blob/master/LICENSE.txt)                           |
| [tslib](https://github.com/microsoft/tslib)                                                                       | 0BSD                      | [github.com/microsoft/tslib](https://github.com/microsoft/tslib/blob/main/LICENSE.txt)                           |

`npm run build` also writes `3rdpartylicenses.txt` with the license text of every JavaScript package in the bundle. It and the files in `licenses/` are published with the site.

## Development tools

Nx, ESLint, Prettier, TypeScript and glTF-Transform build and check the project and are not shipped to visitors.
