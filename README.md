# 🛡️ PKI Certificate Lifecycle Visualizer

An interactive web application that visualizes a certificate trust chain (Root → Intermediate → Leaf) and highlights certificate expiration status. The tool is designed to make PKI concepts clear and visual through a simple, intuitive D3.js graph.

---

## 📦 This Project Includes
- A Node.js backend that serves certificate chain data (mocked or real)
- A D3.js frontend that renders a certificate lifecycle graph
- A simple REST API for communication

---

## 📦 Features

### 🔗 PKI Chain Visualization
- Displays root, intermediate, and leaf certificates  
- Clean left-to-right graph layout  
- Each certificate appears as a node with issuer relationships shown as connecting lines  
- Color-coded for readability:
  - 🟢 **Root**
  - 🔵 **Intermediate**
  - 🟣 **Leaf**
  - 🟠 **Expiring Soon (< 30 days)**
  - 🔴 **Expired**

---

### 📅 Expiration Metadata
Each node shows:
- Subject  
- Issuer  
- Not Before / Not After values  
- Days remaining  
- Status flags (valid / expired / expiring soon)

---

### 🔄 Renewal Simulation
Simulates a certificate renewal event by extending the leaf certificate’s expiration by **1 year**.  
The graph updates immediately without reloading.

---

### 🎛️ Filters
Filter buttons dynamically update the graph to show:
- All certificates  
- Only leaf  
- Only intermediates  
- Only roots  
- Expiring soon (< 30 days)  
- Expired  

---

## ⚙️ How It Works

### 1. Frontend → Backend Communication
The frontend sends a request only when the user clicks **“Fetch Chain”**:
```js
GET /api/chain?host=<hostname>
```

The backend responds with a JSON certificate chain:

```json
{
  "host": "github.com",
  "chain": [
    {
      "id": "leaf",
      "label": "CN=github.com",
      "parentId": "intermediate",
      "daysRemaining": 20,
      "type": "leaf"
    }
  ]
}
```

### After loading the data, the frontend:
- Renders the graph  
- Applies filters  
- Performs renewal simulation  
— all without further backend communication.

---

## 2. Visualization Engine (D3.js)

- **Nodes** = certificates  
- **Links** = issuer relationships  
- **Colors** = status (type + expiration)  
- **Layout** = simple fixed tree (not force-directed) for predictable, readable chains  

---

## 🚀 Running the Project

### Backend
```sh
cd backend
npm install
npm start
```

Backend runs at:
http://localhost:4000/api/chain

Frontend  
Open directly:  
frontend/index.html

—or run a static server:
npx serve frontend

Or use VS Code Live Server.

## 🧪 Testing
Try hosts like:
- github.com  
- google.com  
- example.com  

The backend currently returns a mock 3-certificate chain, ideal for development.

You can replace the mock implementation inside:
backend/opensslParser.js  
with real OpenSSL chain parsing later.

## 🔧 Optional Future Enhancements
- Real OpenSSL certificate chain retrieval  
- PEM file upload support  
- Browser extension to visualize cert chains for any website  
- Compare multiple hosts  
- Real-time expiration monitoring  
- Export graph as PNG/SVG  
