# MMORPG 2D Project - Copilot Instructions

## Project Overview
Basic 2D MMORPG multiplayer game using Node.js, Socket.IO, HTML5 Canvas, and JavaScript.

## Technology Stack
- **Backend**: Node.js, Express, Socket.IO
- **Frontend**: HTML5 Canvas, JavaScript
- **Communication**: WebSocket (Socket.IO)
- **Styling**: CSS3

## Project Structure
```
joguinho/
├── server/server.js       - Main server with Socket.IO logic
├── public/
│   ├── index.html         - Game page
│   ├── game.js            - Client game logic
│   └── style.css          - Styling
├── package.json           - Dependencies
└── README.md              - Documentation
```

## Setup Completed
- ✅ Project structure created
- ✅ Dependencies configured (Express, Socket.IO)
- ✅ Server implemented with game state management
- ✅ Client with Canvas rendering and input handling
- ✅ Real-time multiplayer synchronization
- ✅ Chat system integrated
- ✅ Documentation provided

## How to Run
1. Install dependencies: `npm install`
2. Start server: `npm start`
3. Open browser to `http://localhost:3000`
4. Open multiple tabs/windows to test multiplayer

## Key Features
- Real-time player synchronization
- WebSocket communication via Socket.IO
- Simple 2D rendering with Canvas
- Player movement and position tracking
- Chat system for players
- Custom player names
- Boundary checking for game map

## Testing Multiplayer
Open the same URL in multiple browser windows to see players moving in real-time.

## Future Enhancements
- Database persistence
- Authentication system
- Combat mechanics
- NPCs with AI
- More complex graphics
- Anti-cheat systems
