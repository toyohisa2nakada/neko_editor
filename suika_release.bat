@echo off
@rem 3Dスイカゲームをpecode.comにアップするためのバッチファイル
@rem  0. r変数に入るフォルダの中を削除する(バッチファイル内で削除すると何かのミスですべてを削除してしまうので、ここはマニュアルとした)。
@rem  1. このバッチファイルを実行する。
@rem  2. folderごとzipファイルにしてpecode.comに転送、適宜解凍する。

set r=_suika_release_created_by_batfile
set l=libs

if not exist %r%  mkdir %r%
if not exist %r%\%l%  mkdir %r%\%l%

copy %l%\Canvas3D.js %r%\%l%
copy %l%\CommClient.mjs %r%\%l%
copy %l%\hammer.min.js %r%\%l%
copy %l%\host.js %r%\%l%
copy %l%\guest.js %r%\%l%
copy %l%\collision_animation.js %r%\%l%
copy %l%\screen.js %r%\%l%
copy %l%\Stats.min.mjs %r%\%l%
copy %l%\values.js %r%\%l%
copy %l%\acc.js %r%\%l%
copy %l%\ParticleSystem.js %r%\%l%

copy suika.html %r%
copy suika_controller.html %r%

xcopy suika_assets\* %r%\suika_assets\ /e /i
xcopy 3d_models\simple_ball\*.glb %r%\3d_models\simple_ball\ 
xcopy 3d_models\solar_system\*.glb %r%\3d_models\solar_system\ 
xcopy tried\convexhull_collider_cell_fracture\* %r%\tried\convexhull_collider_cell_fracture\

xcopy libs\three.js-master.r176\build\three.module.js %r%\libs\three.js-master.r176\build\ /i
xcopy libs\three.js-master.r176\build\three.core.js %r%\libs\three.js-master.r176\build\ /i
xcopy libs\three.js-master.r176\examples\jsm\libs\ammo.wasm.js %r%\libs\three.js-master.r176\examples\jsm\libs\ /i
xcopy libs\three.js-master.r176\examples\jsm\libs\ammo.wasm.wasm %r%\libs\three.js-master.r176\examples\jsm\libs\ /i
xcopy libs\three.js-master.r176\examples\jsm\loaders\GLTFLoader.js %r%\libs\three.js-master.r176\examples\jsm\loaders\ /i
xcopy libs\three.js-master.r176\examples\jsm\utils\BufferGeometryUtils.js %r%\libs\three.js-master.r176\examples\jsm\utils\ /i

:end
