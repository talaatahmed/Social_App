import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { BadRequestException, verifyToken } from "../Utils";
import { chatInitiation } from "../Modules/Chat/chat";

let io: Server;
export const connectedSockets = new Map<string, string[]>();

function socketAuthentication(socket: Socket, next: Function) {
  const token: string = socket.handshake.auth.authorization;
  if (!token) throw new BadRequestException("no vaild token to autenticate socketio");

  const decodedData = verifyToken(token, process.env.JWT_ACCESS_SECRET as string);
  socket.data = { userId: decodedData._id };
  const userTabs = connectedSockets.get(socket.data.userId);

  if (!userTabs) connectedSockets.set(socket.data.userId, [socket.id]);
  else userTabs.push(socket.id);
  // console.log("connectedSockets => ", connectedSockets);
  const user = { _id: socket.data.userId, firstName: decodedData.firstName, lastName: decodedData.lastName };
  socket.emit("connected", { user });
  // console.log(user);

  next();
}

function socketDisconnection(socket: Socket) {
  socket.on("disconnect", () => {
    const userId = socket.data.userId;
    let userTabs = connectedSockets.get(userId);
    if (userTabs && userTabs.length) {
      userTabs = userTabs.filter((tab) => tab !== socket.id);
      if (!userTabs.length) connectedSockets.delete(userId);
    }
    socket.broadcast.emit("disconnect_user", { userId, socketId: socket.id });
  });
}

export const ioInializer = (server: HttpServer) => {
  io = new Server(server, { cors: { origin: "*" } });

  io.use(socketAuthentication);

  io.on("connection", (socket: Socket) => {
    // console.log("A user connected");
    chatInitiation(socket);
    socketDisconnection(socket);
  });
};

export const getIo = () => {
  try {
    if (!io) throw new Error("Socket.io is not initialized ...");
    return io;
  } catch (error) {
    console.log(error);
    return null;
  }
};
