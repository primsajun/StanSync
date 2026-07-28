const db = require('./db');

module.exports = function(io) {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Expect clients to authenticate or identify themselves
    socket.on('identify', (userId) => {
      // In a real app, verify JWT here
      socket.join(userId);
      console.log(`Socket ${socket.id} joined room for user ${userId}`);
    });

    // Handle sending a message
    socket.on('send_message', async (data, callback) => {
      const { id, senderId, receiverId, text, time, isOneView } = data;
      
      try {
        // Save to PostgreSQL
        await db.query(
          `INSERT INTO messages (id, sender_id, receiver_id, text, time, is_one_view)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, senderId, receiverId, text, time, isOneView]
        );

        // Emit to the receiver if they are connected
        socket.to(receiverId).emit('receive_message', {
          id,
          senderId,
          text,
          time,
          isOneView,
          viewed: false
        });

        if(callback) callback({ success: true });
      } catch (err) {
        console.error('Error saving message:', err);
        if(callback) callback({ success: false, error: err.message });
      }
    });

    // Handle viewing a message (especially one-view messages)
    socket.on('mark_viewed', async (data, callback) => {
      const { messageId, senderId } = data;

      try {
        const result = await db.query(`SELECT is_one_view FROM messages WHERE id = $1`, [messageId]);
        
        if (result.rows.length > 0) {
          const msg = result.rows[0];

          if (msg.is_one_view) {
            // Delete the message completely from the DB
            await db.query(`DELETE FROM messages WHERE id = $1`, [messageId]);
            console.log(`One-view message ${messageId} viewed and destroyed.`);
            
            // Notify the original sender that their message was viewed and destroyed
            socket.to(senderId).emit('message_destroyed', { messageId });
          } else {
            // Just mark it as viewed for standard messages
            await db.query(`UPDATE messages SET viewed = true WHERE id = $1`, [messageId]);
            socket.to(senderId).emit('message_read', { messageId });
          }
        }
        
        if(callback) callback({ success: true });
      } catch (err) {
        console.error('Error marking message as viewed:', err);
        if(callback) callback({ success: false, error: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};
