
# MMORPG 2D - Multiplayer Online Game

Um MMORPG 2D básico e funcional desenvolvido com JavaScript, Node.js, Socket.IO e HTML5 Canvas. Este projeto demonstra a implementação de um servidor de jogo multiplayer em tempo real com sincronização de estado entre clientes.

## 🎮 Características

- **Multiplayer em Tempo Real**: Suporte para múltiplos jogadores conectados simultaneamente
- **Sincronização de Estado**: Posição dos jogadores sincronizada em tempo real via WebSocket
- **Chat Integrado**: Sistema de chat multiplayer dentro do jogo
- **Controles Simples**: Movimento com WASD ou setas
- **Renderização 2D**: Gráficos simples usando HTML5 Canvas
- **Identificação de Jogadores**: Cada jogador pode customizar seu nome

## 📋 Pré-requisitos

- Node.js (versão 14.0.0 ou superior)
- npm (geralmente vem com Node.js)
- Um navegador web moderno

## 🚀 Como Executar

### 1. Instalar Dependências

```bash
npm install
```

### 2. Iniciar o Servidor

```bash
npm start
```

Você deve ver a mensagem:
```
🎮 MMORPG 2D Server running on http://localhost:3000
📡 WebSocket connection enabled via Socket.IO
```

### 3. Acessar o Jogo

Abra seu navegador e acesse: `http://localhost:3000`

Para testar com múltiplos jogadores, abra a URL em várias abas/janelas do navegador.

## 🎮 Controles do Jogo

| Tecla | Ação |
|-------|------|
| **W / ↑** | Mover para cima |
| **A / ←** | Mover para esquerda |
| **S / ↓** | Mover para baixo |
| **D / →** | Mover para direita |
| **Enter** | Enviar mensagem no chat |

## 📁 Estrutura do Projeto

```
joguinho/
├── server/
│   └── server.js           # Servidor Node.js com Socket.IO
├── public/
│   ├── index.html          # Página HTML principal
│   ├── game.js             # Lógica do cliente (renderização e input)
│   └── style.css           # Estilos CSS
├── package.json            # Dependências do projeto
└── README.md               # Este arquivo
```

## 🔧 Configuração do Servidor

As seguintes variáveis de ambiente podem ser customizadas:

- `PORT`: Porta do servidor (padrão: 3000)

Exemplo:
```bash
PORT=8080 npm start
```

## 🛠️ Arquitetura

### Backend (server.js)

O servidor gerencia:
- **Conexões de Clientes**: Aceita e mantém conexões WebSocket
- **Estado do Jogo**: Armazena posição e dados de cada jogador
- **Eventos**: Sincroniza movimento, chat e entrada/saída de jogadores
- **Broadcast**: Envia atualizações para todos os clientes conectados

### Frontend (game.js)

O cliente gerencia:
- **Renderização**: Desenha jogadores no canvas
- **Input**: Captura entrada do teclado
- **Comunicação**: Envia eventos ao servidor e recebe atualizações
- **UI**: Gerencia chat e informações de jogador

## 📦 Dependências

- **express**: Framework web para servir arquivos estáticos
- **socket.io**: Biblioteca para comunicação em tempo real via WebSocket

## 🎨 Personalização

### Mudar a Cor de um Jogador

Edite `server/server.js`, linha onde o jogador é criado:
```javascript
color: `hsl(${Math.random() * 360}, 70%, 60%)`
```

### Mudar o Tamanho do Mapa

Edite `server/server.js` na seção `GAME_CONFIG`:
```javascript
const GAME_CONFIG = {
  WIDTH: 1000,      // Largura do mapa
  HEIGHT: 600,      // Altura do mapa
  // ... outras configurações
};
```

### Ajustar a Velocidade do Jogador

Edite `GAME_CONFIG.PLAYER_SPEED`:
```javascript
PLAYER_SPEED: 5    // Aumentar para maior velocidade
```

## 🐛 Troubleshooting

### "EADDRINUSE: address already in use :::3000"
Já há outro processo usando a porta 3000. Termine o processo ou use outra porta:
```bash
PORT=3001 npm start
```

### Jogadores não sincronizam
- Verifique se o servidor está rodando
- Cheque a conexão WebSocket no console do navegador (F12)
- Certifique-se de que não há firewall bloqueando a conexão

### Chat não funciona
- Verifique o console do navegador para erros
- Certifique-se de que o Socket.IO está conectado corretamente

## 🔮 Futuras Melhorias

- [ ] Sistema de inventário
- [ ] NPCs com IA
- [ ] Sistema de combate
- [ ] Persistência de dados em banco de dados
- [ ] Diferentes áreas/mapas
- [ ] Efeitos visuais e animações
- [ ] Sistema de habilidades
- [ ] Leaderboard

## 📝 Notas

Este é um protótipo básico para fins educacionais. Para um jogo em produção, considere:
- Implementar validação no servidor
- Adicionar sistema de autenticação
- Usar um banco de dados real (MongoDB, PostgreSQL, etc.)
- Implementar mecanismos anti-cheat
- Otimizar a transmissão de dados
- Adicionar compressão de estado

## 📄 Licença

ISC

## 👤 Autor

Desenvolvido como protótipo de MMORPG 2D educacional.

## 💬 Suporte

Para dúvidas ou problemas, verifique:
1. Se o Node.js está instalado: `node --version`
2. Se as dependências estão instaladas: `npm list`
3. O console do navegador (F12) para erros
4. O terminal do servidor para mensagens de log
