const setupSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('🔌 User connected:', socket.id);

    // Join room based on user role
    socket.on('joinRoom', (userData) => {
      socket.join(userData.role);
      console.log(`👤 ${userData.name} joined ${userData.role} room`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('🔌 User disconnected:', socket.id);
    });
  });
};

module.exports = setupSocket;