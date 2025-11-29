const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Base de données en mémoire (Map)
// Clé = NodeID, Valeur = { info, stats, socket }
const nodes = new Map();

console.log("------------------------------------------");
console.log("🚀 SWS CONTROL PLANE - DÉMARRAGE");
console.log("------------------------------------------");

wss.on('connection', (ws, req) => {
  let nodeId = null;
  const ip = req.socket.remoteAddress;

  console.log(`[CONNEXION] Nouvelle tentative depuis ${ip}`);

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);

      // 1. Enregistrement du Node (Handshake)
      if (data.type === 'REGISTER') {
        nodeId = data.id;
        nodes.set(nodeId, {
          id: nodeId,
          name: data.name,
          ip: ip,
          specs: data.specs,
          status: 'ONLINE',
          joinedAt: new Date(),
          stats: {},
          hostedApps: 0, // Initial app count
          socket: ws 
        });
        console.log(`✅ NODE REJOINT: ${data.name} (${nodeId})`);
        
        // Confirmer au node
        ws.send(JSON.stringify({ type: 'ACK', message: 'Welcome to the Grid' }));
      } 
      // 2. Réception des stats (Heartbeat)
      else if (data.type === 'STATS') {
        if (nodeId && nodes.has(nodeId)) {
            const node = nodes.get(nodeId);
            node.stats = data.payload;
            node.lastSeen = new Date();
            // console.log(`❤️ Heartbeat ${nodeId}: CPU ${data.payload.cpuUsage}%`);
        }
      }
      // 3. Réponse d'une commande
      else if (data.type === 'CMD_RESULT') {
        console.log(`📝 LOG DU NODE (${nodeId}):`, data.payload);
      }

    } catch (e) {
      console.error("❌ Erreur JSON:", e.message);
    }
  });

  ws.on('close', () => {
    if (nodeId) {
      console.log(`⚠️ NODE PERDU: ${nodeId}`);
      if (nodes.has(nodeId)) {
          // Mark the node as OFFLINE instead of removing it, 
          // so we keep the history/earnings data for the dashboard.
          const node = nodes.get(nodeId);
          node.status = 'OFFLINE';
          node.socket = null; // Clean up the socket reference
      }
    }
  });
});

// --- API POUR LE DASHBOARD ---

// Lister les nodes
app.get('/api/nodes', (req, res) => {
  const safeNodes = Array.from(nodes.values()).map(n => ({
    id: n.id,
    name: n.name,
    status: n.status,
    specs: n.specs,
    stats: n.stats,
    ip: n.ip,
    hostedApps: n.hostedApps
  }));
  res.json(safeNodes);
});

// Envoyer une charge de travail (Deploy)
app.post('/api/deploy', (req, res) => {
    const { nodeId, config } = req.body;
    
    // config expects: { image, name, portMapping, envVars, cpuLimit }

    const node = nodes.get(nodeId);
    if (!node || node.status !== 'ONLINE' || !node.socket) {
        return res.status(404).json({ error: "Node introuvable ou hors ligne" });
    }

    console.log(`⚡ ORDRE DE DÉPLOIEMENT SUR ${nodeId}:`, config);

    // Envoyer la commande via WebSocket
    try {
      node.socket.send(JSON.stringify({
          type: 'DEPLOY',
          payload: config
      }));
      // Increment app count
      node.hostedApps = (node.hostedApps || 0) + 1;
      
      res.json({ success: true, message: "Ordre envoyé au Zombie" });
    } catch (err) {
      console.error("Erreur d'envoi WebSocket:", err);
      res.status(500).json({ error: "Echec de l'envoi de la commande" });
    }
});

// Envoyer une commande de redémarrage (Reboot)
app.post('/api/reboot', (req, res) => {
  const { nodeId } = req.body;
  
  const node = nodes.get(nodeId);
  if (!node || node.status !== 'ONLINE' || !node.socket) {
      return res.status(404).json({ error: "Node introuvable ou hors ligne" });
  }

  console.log(`🔄 ORDRE DE REDÉMARRAGE: ${nodeId}`);

  // Envoyer la commande via WebSocket
  try {
    node.socket.send(JSON.stringify({
        type: 'REBOOT'
    }));
    res.json({ success: true, message: "Signal de redémarrage envoyé" });
  } catch (err) {
    console.error("Erreur d'envoi WebSocket:", err);
    res.status(500).json({ error: "Echec de l'envoi de la commande" });
  }
});

server.listen(8080, '0.0.0.0', () => {
  console.log('📡 Serveur écoute sur http://0.0.0.0:8080');
});