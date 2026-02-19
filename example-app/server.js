/**
 * Servidor de exemplo para testar Cypress
 * Execute: node example-app/server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// Dados mockados
const users = [
  { id: '1', name: 'Admin User', email: 'admin@test.com', role: 'admin' },
  { id: '2', name: 'Test User', email: 'user@test.com', role: 'user' },
];

const validCredentials = {
  email: 'user@test.com',
  password: 'Password123!',
};

// Rotas da API
const routes = {
  'POST /api/auth/login': (body) => {
    if (body.email === validCredentials.email && body.password === validCredentials.password) {
      return { status: 200, data: { token: 'fake-jwt-token', user: users[1] } };
    }
    if (body.email === 'blocked@test.com') {
      return { status: 403, data: { error: 'Conta bloqueada. Tente novamente em 15 minutos.' } };
    }
    return { status: 401, data: { error: 'Credenciais inválidas' } };
  },
  
  'GET /api/auth/me': () => {
    return { status: 200, data: users[1] };
  },
  
  'GET /api/users': () => {
    return { status: 200, data: { data: users, total: users.length, page: 1, limit: 10 } };
  },
  
  'GET /api/users/:id': (_, params) => {
    const user = users.find(u => u.id === params.id);
    if (user) return { status: 200, data: user };
    return { status: 404, data: { error: 'Usuário não encontrado' } };
  },
  
  'POST /api/users': (body) => {
    if (users.find(u => u.email === body.email)) {
      return { status: 409, data: { error: 'Email já cadastrado' } };
    }
    const newUser = { id: String(users.length + 1), ...body };
    users.push(newUser);
    return { status: 201, data: newUser };
  },
  
  'PUT /api/users/:id': (body, params) => {
    const index = users.findIndex(u => u.id === params.id);
    if (index === -1) return { status: 404, data: { error: 'Usuário não encontrado' } };
    users[index] = { ...users[index], ...body };
    return { status: 200, data: users[index] };
  },
  
  'DELETE /api/users/:id': (_, params) => {
    const index = users.findIndex(u => u.id === params.id);
    if (index === -1) return { status: 404, data: { error: 'Usuário não encontrado' } };
    users.splice(index, 1);
    return { status: 204, data: null };
  },
};

// Servir arquivos estáticos
function serveStatic(res, filePath) {
  const fullPath = path.join(__dirname, 'public', filePath);
  const ext = path.extname(fullPath);
  const contentTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
  };
  
  if (fs.existsSync(fullPath)) {
    res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'text/plain' });
    res.end(fs.readFileSync(fullPath));
    return true;
  }
  return false;
}

// Parsear body JSON
function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        resolve({});
      }
    });
  });
}

// Servidor HTTP
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const method = req.method;
  const pathname = url.pathname;
  
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  
  // Páginas HTML
  const pageRoutes = {
    '/': 'index.html',
    '/login': 'login.html',
    '/dashboard': 'dashboard.html',
    '/users': 'users.html',
    '/users/new': 'users-form.html',
  };
  
  // Verificar se é página
  if (pageRoutes[pathname]) {
    if (serveStatic(res, pageRoutes[pathname])) return;
  }
  
  // Verificar rotas de API
  for (const [route, handler] of Object.entries(routes)) {
    const [routeMethod, routePath] = route.split(' ');
    
    if (method !== routeMethod) continue;
    
    // Match com parâmetros dinâmicos
    const routeParts = routePath.split('/');
    const pathParts = pathname.split('/');
    
    if (routeParts.length !== pathParts.length) continue;
    
    const params = {};
    let match = true;
    
    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(':')) {
        params[routeParts[i].slice(1)] = pathParts[i];
      } else if (routeParts[i] !== pathParts[i]) {
        match = false;
        break;
      }
    }
    
    if (match) {
      const body = await parseBody(req);
      const result = handler(body, params);
      res.writeHead(result.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result.data));
      return;
    }
  }
  
  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════╗
║     🚀 Servidor de Exemplo para Cypress            ║
╠════════════════════════════════════════════════════╣
║  URL: http://localhost:${PORT}                       ║
║                                                    ║
║  Páginas:                                          ║
║    /login     - Página de login                    ║
║    /dashboard - Dashboard (após login)             ║
║    /users     - Lista de usuários                  ║
║                                                    ║
║  Credenciais válidas:                              ║
║    Email: user@test.com                            ║
║    Senha: Password123!                             ║
║                                                    ║
║  Para testar com Cypress:                          ║
║    npm run cypress:open                            ║
╚════════════════════════════════════════════════════╝
`);
});
