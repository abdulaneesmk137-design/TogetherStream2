const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files
app.use('/public', express.static(path.join(__dirname, 'public')));

// Serve index.html on root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// In-memory storage
// rooms[room_id] = { users: { socketId: username }, video_state: { ... } }
const rooms = {};

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        // Find room user was in
        for (const roomId in rooms) {
            const room = rooms[roomId];
            if (room.users[socket.id]) {
                const username = room.users[socket.id];
                delete room.users[socket.id];

                // Notify others
                io.to(roomId).emit('message', {
                    type: 'system',
                    text: `${username} has left the room.`
                });

                io.to(roomId).emit('user_list_update', {
                    users: Object.values(room.users)
                });

                // Clean up empty room
                if (Object.keys(room.users).length === 0) {
                    delete rooms[roomId];
                }
                break;
            }
        }
    });

    socket.on('join_room_event', (data) => {
        const { room_id, username } = data;
        if (!room_id || !username) return;

        socket.join(room_id);

        if (!rooms[room_id]) {
            rooms[room_id] = {
                users: {},
                video_state: {
                    source: 'youtube',
                    videoId: '',
                    paused: true,
                    currentTime: 0,
                    timestamp: 0
                }
            };
        }

        rooms[room_id].users[socket.id] = username;
        console.log(`User ${username} joined ${room_id}`);

        // Notify user of success & current state
        socket.emit('joined_room', {
            room_id: room_id,
            video_state: rooms[room_id].video_state
        });

        // Notify others
        io.to(room_id).emit('message', {
            type: 'system',
            text: `${username} has joined the room!`
        });

        // Update user list
        io.to(room_id).emit('user_list_update', {
            users: Object.values(rooms[room_id].users)
        });
    });

    socket.on('chat_message', (data) => {
        const { room_id, text } = data;
        const room = rooms[room_id];
        if (room && room.users[socket.id]) {
            const username = room.users[socket.id];
            io.to(room_id).emit('message', {
                type: 'user',
                username: username,
                text: text
            });
        }
    });

    socket.on('sync_action', (data) => {
        const { room_id, action, video_data } = data;
        if (rooms[room_id]) {
            const room = rooms[room_id];

            if (action === 'change_video') {
                room.video_state.source = video_data.source || 'youtube';
                room.video_state.videoId = video_data.videoId || '';
                room.video_state.paused = true;
                room.video_state.currentTime = 0;

                // Notify system message
                const username = room.users[socket.id] || 'Partner';
                io.to(room_id).emit('message', {
                    type: 'system',
                    text: `${username} changed the video.`
                });
            } else {
                if (video_data.currentTime !== undefined) room.video_state.currentTime = video_data.currentTime;
                if (video_data.paused !== undefined) room.video_state.paused = video_data.paused;
            }

            // Broadcast to all usually works best for simplicity, 
            // relying on client logic to avoid feedback loops for sender if needed,
            // or we use socket.broadcast.to(room_id) to skip sender.
            // In the Python version we skipped sender. Let's skip sender here too.
            socket.to(room_id).emit('sync_update', {
                action: action,
                video_data: video_data,
                source_user: room.users[socket.id]
            });
        }
    });

    socket.on('send_reaction', (data) => {
        const { room_id, emoji } = data;
        if (rooms[room_id]) {
            io.to(room_id).emit('reaction_display', {
                emoji: emoji,
                username: rooms[room_id].users[socket.id]
            });
        }
    });

    socket.on('typing_status', (data) => {
        const { room_id, is_typing } = data;
        if (rooms[room_id]) {
            const username = rooms[room_id].users[socket.id];
            socket.to(room_id).emit('typing_update', {
                username: username,
                is_typing: is_typing
            });
        }
    });

});

// Use PORT 8000 to match previous instructions/README
const PORT = process.env.PORT || 8000;
server.listen(PORT, () => {
    console.log(`listening on *:${PORT}`);
});
