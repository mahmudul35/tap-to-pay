import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { JwtPayload, SocketEvent, getOrgRoom, getTerminalRoom } from '../types';

let io: Server;

export const initSocket = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  // Authenticate socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
      socket.data.user = decoded;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = socket.data.user as JwtPayload;
    console.log(`Socket connected: ${user.email} (${user.role})`);

    // Auto-join organization room
    if (user.organizationId) {
      socket.join(getOrgRoom(user.organizationId));
    }

    // Terminal joins its own room
    socket.on('terminal:join', (terminalId: string) => {
      socket.join(getTerminalRoom(terminalId));
    });

    // Terminal heartbeat
    socket.on('terminal:heartbeat', (data: { terminalId: string; batteryLevel?: number }) => {
      if (user.organizationId) {
        io.to(getOrgRoom(user.organizationId)).emit(SocketEvent.TERMINAL_STATUS, {
          terminalId: data.terminalId,
          status: 'online',
          batteryLevel: data.batteryLevel,
          timestamp: new Date(),
        });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${user.email}`);
    });
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

// Emit to organization room
export const emitToOrg = (orgId: string, event: SocketEvent, data: unknown): void => {
  getIO().to(getOrgRoom(orgId)).emit(event, data);
};

// Emit to terminal room
export const emitToTerminal = (terminalId: string, event: SocketEvent, data: unknown): void => {
  getIO().to(getTerminalRoom(terminalId)).emit(event, data);
};
