export const _camera = {
    _camera: undefined,
    _camera_initialized_backup: undefined,
    _UltraFace: undefined,
    _bbox_values: undefined,
    // 指定時間がたったかどうかを確認する
    _alarm: {
        _time: undefined,
        set: function (msec) {
            this._time = performance.now() + msec;
        },
        done: function () {
            return performance.now() >= this._time;
        },
    },
    uninit: function () {
        if (this._camera === undefined) {
            return;
        }
        this._camera_initialized_backup = this._camera;
        this._camera = undefined;
    },
    init: async function ({values,log}) {
        if(import.meta.url.includes("pecode.com")){
            alert("一時的にスマートフォンでの顔によるカメラ移動は中止");
            return;
        }
        if (this._camera_initialized_backup !== undefined) {
            this._camera = this._camera_initialized_backup;
            this._camera_initialized_backup = undefined;
            return;
        }
        console.log("### camera機能はactive cameraに移動したので、デスクトップからsuika.htmlを開く必要がある。")
        this._UltraFace = (await import("/ActiveCamera/webcamera/UltraFace.js")).UltraFace;
        await this._UltraFace.init("/ActiveCamera/webcamera");

        this._bbox_values = [...Array(4)].map(() => values.create_values(8));

        // videoのresolutionはUltraFaceの入力データサイズとするが、スマートフォンでvideo elementの
        // 縦横が自動的に変わるので、videoのサイズは正方向とする。そのためUltraFaceの入力サイズのうち
        // 大きい方に合わせて正方形として、その正方形からUltraFaceの入力サイズを切り取って予測する。
        const camera = (await import("/ActiveCamera/webcamera/camera.js")).camera;
        await camera.init(document.getElementById("camera_controller")
            , this._UltraFace._params.wh.reduce((a, e) => { const mx = Math.max(a, e); return [mx, mx] }));

        const device = camera._devices.filter(e => e.label.includes("front"))[0] ??
            camera._devices.filter(e => e.label.includes("Integrated"))[0];
        if (device !== undefined) {
            camera.set_device({ deviceId: device.deviceId });
        }
        this._alarm.set(1000);
        this._camera = camera;
    },
    execute: async function (camera_move) {
        if (this._camera === undefined) {
            return;
        }
        this._camera.render();
        if (this._alarm.done()) {
            this._alarm.set(100);

            // 顔認識
            const faces = this._UltraFace.rescale_ratio(
                await this._UltraFace.predict(
                    this._camera.get_imageData()), this._camera.get_image_wh());
            this._bbox_values.forEach((e, i) => e.add(faces[1].bbox[i]));
        }
        // console.log(faces)
        const ctx = this._camera.get_video_canvas_ctx();
        ctx.strokeRect(
            this._bbox_values[0].ave() * this._camera.get_image_wh()[0],
            this._bbox_values[1].ave() * this._camera.get_image_wh()[1],
            (this._bbox_values[2].ave() - this._bbox_values[0].ave()) * this._camera.get_image_wh()[0],
            (this._bbox_values[3].ave() - this._bbox_values[1].ave()) * this._camera.get_image_wh()[1]);

        // カメラ画角を横+-20度、縦+-30度, 0.5は中心位置
        const fov = [[40, 0.5], [80, 0.8]].map(e => [e[0] * Math.PI / 180, e[1]]);
        camera_move({
            ...fov.reduce(([fov0, a0], [fov1, a1]) => {
                const angles = [fov0, fov1].map(
                    (fov, i) => fov * (((this._bbox_values[i].ave() + this._bbox_values[i + 2].ave()) / 2) - [a0, a1][i]));
                return { axyz: [angles[1], -angles[0], 0] };
            })
        });
    },

};