export const _acc = {
    _module: undefined,
    _values: undefined,
    _axes: ["x", "y", "z"],
    uninit: function () {
        this._module = undefined;
    },
    init: async function (values) {
        this._module = (await import("../../libs/acc.js")).acc;
        this._values = this._axes.reduce(
            (a, e) => ({ ...a, [[e]]: values.create_values(64, e) }), {});
    },
    execute_start: async function (camera_move, in_user_action) {
        if (this._module === undefined) {
            return;
        }
        await this._module.init(motion => {
            this._axes.forEach(axis => this._values[axis].add(motion.accelerationIncludingGravity[axis]));
            camera_move({ ax: this._values.y.ave() / -10 });
        }, in_user_action);
    },
};