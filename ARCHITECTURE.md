# MMORPG 2D - Arquitetura Modular

## 📁 Estrutura do Projeto

```
joguinho/
├── server/
│   └── server.js              # Servidor Node.js + Socket.IO
├── public/
│   ├── index.html             # Interface HTML
│   ├── style.css              # Estilos CSS
│   ├── spriteLoader.js        # Gerenciador de sprites
│   ├── GameManager.js         # Orquestrador principal
│   ├── src/
│   │   ├── Player.js          # Classe de Jogador
│   │   ├── AnimationManager.js# Gerenciador de animações
│   │   ├── InputHandler.js    # Entrada do usuário
│   │   ├── Renderer.js        # Renderização em Canvas
│   │   └── SocketManager.js   # Comunicação com servidor
│   └── sprites/
│       ├── Swordsman_lvl1_Idle_without_shadow.png
│       └── Swordsman_lvl1_attack_without_shadow.png
└── package.json               # Dependências do projeto
```

## 🎯 Arquitetura de Classes

### **GameManager.js** (Orquestrador)
Coordena todos os managers e controla o loop principal do jogo.

**Responsabilidades:**
- Inicializar sistema de jogo
- Gerenciar estado dos jogadores
- Processar callbacks do servidor
- Executar game loop
- Manipular chat

**Métodos principais:**
```javascript
init()              // Inicializa o jogo
handleMovement()    // Processa entrada de movimento
handleAttack()      // Processa ataque
handleChat()        // Processa chat
gameLoop()          // Loop principal (60 FPS)
```

---

### **Player.js** (Modelo)
Representa um jogador individual com seus dados e estado.

**Propriedades:**
```javascript
id              // ID único do jogador
name            // Nome do jogador
x, y            // Posição no mapa
vx, vy          // Velocidade
color           // Cor do jogador
animationState  // Estado atual ('idle' ou 'attack')
```

**Métodos:**
```javascript
setVelocity(vx, vy)        // Define velocidade
setPosition(x, y)           // Define posição
setAnimationState(state)    // Muda estado de animação
isMoving()                  // Verifica se está se movendo
isAttacking()               // Verifica se está atacando
```

---

### **InputHandler.js** (Entrada)
Gerencia toda entrada do usuário (teclado, mouse, botões).

**Responsabilidades:**
- Capturar input do teclado (WASD, Setas)
- Processar ataques (SPACE ou botão)
- Processar chat (Enter)
- Throttling de movimento (50ms)
- Cooldown de ataque (600ms)

**Métodos públicos:**
```javascript
getMovementInput()          // Retorna {vx, vy} baseado em teclas
canSendMovement()           // Verifica se deve enviar movimento
performAttack()             // Executa ataque
sendChatMessage()           // Envia mensagem de chat
```

---

### **AnimationManager.js** (Animações)
Gerencia todas as animações de sprites.

**Responsabilidades:**
- Carregar sprite sheets
- Criar animações
- Determinar qual animação tocar
- Desenhar sprites animados

**Animações disponíveis:**
```javascript
'swordsman_idle'   // 4 frames @ 5 FPS (parado)
'swordsman_attack' // 8 frames @ 12 FPS (atacando)
```

**Métodos:**
```javascript
loadSprites()                       // Carrega todos os sprites
createAnimation(name, ...)          // Define uma animação
getAnimationName(player)            // Retorna animação para tocar
drawAnimatedSprite(ctx, ...)        // Desenha sprite animado
```

---

### **Renderer.js** (Renderização)
Responsável por desenhar tudo no canvas.

**Responsabilidades:**
- Limpar canvas
- Desenhar grid de fundo
- Desenhar cada jogador
- Desenhar nomes dos jogadores
- Desenhar indicadores de movimento

**Métodos:**
```javascript
clear()                             // Limpa canvas
drawGrid()                          // Desenha grid
drawPlayer(player, animMgr, isLocal)// Desenha um jogador
render(players, localPlayer, animMgr)// Renderiza tudo
```

---

### **SocketManager.js** (Comunicação)
Gerencia toda comunicação com o servidor via Socket.IO.

**Eventos enviados ao servidor:**
```javascript
playerMove(vx, vy)                  // Movimento
playerAttack(x, y)                  // Ataque
chatMessage(text)                   // Chat
changeName(name)                    // Mudar nome
```

**Eventos recebidos do servidor:**
```javascript
playerInit              // Inicialização do jogador
playersUpdate           // Lista de jogadores
playerJoined            // Novo jogador entrou
playerPositionUpdate    // Atualização de posição
playerLeft              // Jogador saiu
chatMessageBroadcast    // Mensagem de chat
playerNameChanged       // Nome do jogador mudou
playerAttack            // Ataque de outro jogador
```

**Métodos:**
```javascript
connect()                           // Conecta ao servidor
emitPlayerMove(vx, vy)              // Envia movimento
emitPlayerAttack(x, y)              // Envia ataque
emitChatMessage(text)               // Envia chat
emitChangeName(name)                // Envia mudança de nome
isConnected()                       // Verifica se conectado
```

---

## 🔄 Fluxo de Dados

### **Movimento:**
```
Player press WASD
    ↓
InputHandler.handleKeyDown()
    ↓
GameManager.handleMovement()
    ↓
SocketManager.emitPlayerMove()
    ↓
Server broadcasts playerPositionUpdate
    ↓
SocketManager receives update
    ↓
GameManager.onPlayerPositionUpdate()
    ↓
Player.setPosition() updates local player
    ↓
Renderer draws new position
```

### **Ataque:**
```
Player press SPACE
    ↓
InputHandler.performAttack()
    ↓
GameManager.handleAttack()
    ↓
Player.setAnimationState('attack')
    ↓
SocketManager.emitPlayerAttack()
    ↓
Server broadcasts playerAttack event
    ↓
All clients receive attack
    ↓
AnimationManager plays attack animation
    ↓
Renderer draws attack animation
```

---

## 🚀 Como Adicionar Novos Recursos

### **Adicionar Nova Animação:**
1. Coloque o sprite em `public/sprites/`
2. Em `AnimationManager.loadSprites()`, carregue o sprite:
   ```javascript
   await spriteLoader.loadSprite('walk', 'src/sprites/walk.png');
   ```
3. Crie a animação:
   ```javascript
   this.createAnimation('swordsman_walk', 'walk', 64, 64, 8, 10);
   ```
4. Atualize `getAnimationName()` para usar a nova animação

### **Adicionar Nova Ação (ex: Magia):**
1. Adicione ao `InputHandler` (ex: tecla 'Q'):
   ```javascript
   if (e.key === 'q') this.onMagic();
   ```
2. Em `GameManager`, implemente `handleMagic()`:
   ```javascript
   handleMagic() {
     this.socketManager.emitPlayerMagic(...);
   }
   ```
3. No servidor, processe o evento e broadcast

### **Adicionar Novo Sistema (ex: Inimigos):**
1. Crie `Enemy.js` baseado em `Player.js`
2. Crie `EnemyManager.js` para gerenciar inimigos
3. Integre em `GameManager`
4. Adicione renderização em `Renderer.drawEnemy()`

---

## ⚙️ Configuração do Servidor

**Arquivo:** `server/server.js`

**Configurações:**
```javascript
const GAME_CONFIG = {
  WIDTH: 1000,
  HEIGHT: 600,
  PLAYER_SIZE: 30,
  PLAYER_SPEED: 5,
  MAP_BOUNDARY: 20
};
```

---

## 📊 Estado do Jogador

**No Cliente:**
```javascript
{
  id: 1,
  name: "Player1",
  x: 500,
  y: 300,
  vx: 0,
  vy: 0,
  color: "#ff5555",
  animationState: "idle"
}
```

**No Servidor:**
```javascript
{
  id: 1,
  socketId: "socket123",
  x: 500,
  y: 300,
  vx: 0,
  vy: 0,
  color: "#ff5555",
  name: "Player1"
}
```

---

## 🐛 Debug

**Console do Navegador:**
```javascript
// Ver todos os jogadores
gameManager.players

// Ver jogador local
gameManager.localPlayer

// Ver estado de conexão
gameManager.socketManager.isConnected()

// Ver frame atual
console.log('FPS:', 1000 / (Date.now() - lastTime));
```

---

## 📝 Próximos Passos

- [ ] Implementar animação de caminhada
- [ ] Adicionar sistema de combate (dano, HP)
- [ ] Criar NPCs com IA
- [ ] Adicionar itens e inventário
- [ ] Implementar efeitos visuais (partículas)
- [ ] Adicionar som
- [ ] Criar banco de dados persistente
- [ ] Implementar zonas/mapas diferentes

---

## 🎮 Controles

| Ação | Tecla |
|------|-------|
| Mover para cima | W / ↑ |
| Mover para baixo | S / ↓ |
| Mover para esquerda | A / ← |
| Mover para direita | D / → |
| Atacar | SPACE / Botão |
| Chat | ENTER |

---

**Criado em:** Dezembro de 2025  
**Versão:** 2.0 (Arquitetura Modular)
