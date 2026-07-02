
/*
*/
import { CommClient } from "../../libs/CommClient.mjs";
export const viewer = {
    _params: {
        max_next_objs: 4,
    },
    _next_objs_inf: [],
    _game: undefined,
    _update_next_objs_inf: async function () {
        this._next_objs_inf.filter(e => e.removed === true && e.status === "ready").
            forEach(e => this._game._viewer.delete_next_obj(e.next_obj));
        this._next_objs_inf = this._next_objs_inf.filter(e => e.removed === undefined);
        let existing_count = 0;
        for (const inf of this._next_objs_inf) {
            if (inf.status === "ready") {
                existing_count += 1;
            } else if (inf.status === "waiting" && existing_count < this._params.max_next_objs) {
                inf.next_obj = await this._game._viewer.create_next_obj({ ray: true });
                if (inf.next_obj !== undefined) {
                    CommClient.send({ to_id: inf.comm_id, cmd: "text", data: `{"cmd":"ready","obj_type_index":${inf.next_obj.obj.userData.obj_type_index}}` });
                    inf.status = "ready";
                    existing_count += 1;
                }
            }
        }
    },
    // クライアントの次のボール保持を解除して、再度、クライアントからのcreate要求を待つ
    reset_clients: function () {
        CommClient.send({ cmd: "text", data: '{"cmd":"reset"}', to_id: "controllers" });
    },
    init: function (game) {
        this._game = game;

        CommClient.init("viewer", {
            text: async msg => {
                // await message_semaphore.request();
                const den = JSON.parse(msg.data);
                await ({
                    create: async (param) => {
                        this._next_objs_inf.push({
                            next_obj: undefined,
                            status: "waiting",
                            comm_id: msg.from_id,
                        });
                        await this._update_next_objs_inf();
                    },
                    drop: async (param) => {
                        const index = this._next_objs_inf.findIndex(e => e.comm_id === msg.from_id);
                        if (index !== -1) {
                            const obj_inf = this._next_objs_inf.splice(index, 1)[0];
                            this._game._viewer.drop_next_obj(obj_inf.next_obj);
                        }
                    },
                    move: async (param) => {
                        const obj = this._next_objs_inf.filter(e => e.comm_id === msg.from_id)[0]?.next_obj;
                        if (obj !== undefined) {
                            this._game._viewer.move_next_obj(obj, { dx: param[0], dz: param[1] });
                        }
                    },
                })[den.cmd](den.param);
                // message_semaphore.finished();
            },
            server_cmd: async () => {
                // await message_semaphore.request();
                CommClient.send({ cmd: "set_type", type: "camera" });
                // message_semaphore.finished();
            },
            set_type: async msg => {
                // await message_semaphore.request();
                if (msg.data === "closed") {
                    this._next_objs_inf.filter(e => e.comm_id === msg.from_id)?.forEach(e => e.removed = true);
                    await this._update_next_objs_inf();
                }
                // message_semaphore.finished();
            },
        }, () => {
            console.log("websocket closed");
        }, true);
    },
};
