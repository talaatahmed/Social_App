"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIo = exports.ioInializer = exports.connectedSockets = void 0;
const socket_io_1 = require("socket.io");
const Utils_1 = require("../Utils");
const chat_1 = require("../Modules/Chat/chat");
let io;
exports.connectedSockets = new Map();
function socketAuthentication(socket, next) {
    const token = socket.handshake.auth.authorization;
    if (!token)
        throw new Utils_1.BadRequestException("no vaild token to autenticate socketio");
    const decodedData = (0, Utils_1.verifyToken)(token, process.env.JWT_ACCESS_SECRET);
    socket.data = { userId: decodedData._id };
    const userTabs = exports.connectedSockets.get(socket.data.userId);
    if (!userTabs)
        exports.connectedSockets.set(socket.data.userId, [socket.id]);
    else
        userTabs.push(socket.id);
    // console.log("connectedSockets => ", connectedSockets);
    const user = { _id: socket.data.userId, firstName: decodedData.firstName, lastName: decodedData.lastName };
    socket.emit("connected", { user });
    // console.log(user);
    next();
}
function socketDisconnection(socket) {
    socket.on("disconnect", () => {
        const userId = socket.data.userId;
        let userTabs = exports.connectedSockets.get(userId);
        if (userTabs && userTabs.length) {
            userTabs = userTabs.filter((tab) => tab !== socket.id);
            if (!userTabs.length)
                exports.connectedSockets.delete(userId);
        }
        socket.broadcast.emit("disconnect_user", { userId, socketId: socket.id });
    });
}
const ioInializer = (server) => {
    io = new socket_io_1.Server(server, { cors: { origin: "*" } });
    io.use(socketAuthentication);
    io.on("connection", (socket) => {
        // console.log("A user connected");
        (0, chat_1.chatInitiation)(socket);
        socketDisconnection(socket);
    });
};
exports.ioInializer = ioInializer;
const getIo = () => {
    try {
        if (!io)
            throw new Error("Socket.io is not initialized ...");
        return io;
    }
    catch (error) {
        console.log(error);
        return null;
    }
};
exports.getIo = getIo;
