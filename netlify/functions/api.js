const { v4: uuidv4 } = require('uuid');
const { caregivers, clients } = require('../../src/data/seed');
const { matchCaregiversForClient } = require('../../src/utils/matcher');

// In-memory storage (resets on each function invocation in production)
// For persistence, use a database like Fauna, Supabase, or MongoDB Atlas
let caregiversDB = [...caregivers];
let clientsDB = [...clients];
let matchesDB = [];

exports.handler = async (event, context) => {
  const { path, httpMethod, body, queryStringParameters } = event;
  const parsedBody = body ? JSON.parse(body) : {};

  // Helper for responses
  const json = (data, status = 200) => ({
    statusCode: status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify(data)
  });

  const err = (msg, status = 400) => json({ success: false, message: msg }, status);

  // GET /api/caregivers
  if (path === '/api/caregivers' && httpMethod === 'GET') {
    return json({ success: true, data: caregiversDB });
  }

  // GET /api/caregivers/:id
  if (path.match(/^\/api\/caregivers\/[^\/]+$/) && httpMethod === 'GET') {
    const id = path.split('/').pop();
    const caregiver = caregiversDB.find(c => c.id === id);
    if (!caregiver) return err('Caregiver not found', 404);
    return json({ success: true, data: caregiver });
  }

  // POST /api/caregivers
  if (path === '/api/caregivers' && httpMethod === 'POST') {
    const newCaregiver = {
      id: uuidv4(),
      role: 'caregiver',
      rating: 5.0,
      hue: '200',
      initials: parsedBody.name?.slice(0, 2).toUpperCase() || 'CG',
      ...parsedBody
    };
    caregiversDB.push(newCaregiver);
    return json({ success: true, data: newCaregiver }, 201);
  }

  // GET /api/clients
  if (path === '/api/clients' && httpMethod === 'GET') {
    return json({ success: true, data: clientsDB });
  }

  // GET /api/clients/:id
  if (path.match(/^\/api\/clients\/[^\/]+$/) && httpMethod === 'GET') {
    const id = path.split('/').pop();
    const client = clientsDB.find(c => c.id === id);
    if (!client) return err('Client not found', 404);
    return json({ success: true, data: client });
  }

  // POST /api/clients
  if (path === '/api/clients' && httpMethod === 'POST') {
    const newClient = {
      id: uuidv4(),
      role: 'client',
      initials: parsedBody.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'CL',
      ...parsedBody
    };
    clientsDB.push(newClient);
    return json({ success: true, data: newClient }, 201);
  }

  // GET /api/match/client/:id
  if (path.match(/^\/api\/match\/client\/[^\/]+$/) && httpMethod === 'GET') {
    const id = path.split('/').pop();
    const client = clientsDB.find(c => c.id === id);
    if (!client) return err('Client not found', 404);
    return json({
      success: true,
      client,
      matches: matchCaregiversForClient(client, caregiversDB)
    });
  }

  // POST /api/match/confirm
  if (path === '/api/match/confirm' && httpMethod === 'POST') {
    const { clientId, caregiverId } = parsedBody;
    const client = clientsDB.find(c => c.id === clientId);
    const caregiver = caregiversDB.find(c => c.id === caregiverId);
    if (!client || !caregiver) return err('Client or caregiver not found', 404);
    
    if (matchesDB.find(m => m.clientId === clientId && m.caregiverId === caregiverId)) {
      return err('Already matched', 409);
    }
    
    const match = {
      id: uuidv4(),
      clientId,
      caregiverId,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    matchesDB.push(match);
    return json({ success: true, data: match }, 201);
  }

  // GET /api/matches
  if (path === '/api/matches' && httpMethod === 'GET') {
    const enrichedMatches = matchesDB.map(m => ({
      ...m,
      client: clientsDB.find(c => c.id === m.clientId),
      caregiver: caregiversDB.find(c => c.id === m.caregiverId)
    }));
    return json({ success: true, data: enrichedMatches });
  }

  // PATCH /api/matches/:id
  if (path.match(/^\/api\/matches\/[^\/]+$/) && httpMethod === 'PATCH') {
    const id = path.split('/').pop();
    const match = matchesDB.find(m => m.id === id);
    if (!match) return err('Match not found', 404);
    match.status = parsedBody.status || match.status;
    return json({ success: true, data: match });
  }

  // GET /api/stats
  if (path === '/api/stats' && httpMethod === 'GET') {
    return json({
      success: true,
      data: {
        totalCaregivers: caregiversDB.length,
        totalClients: clientsDB.length,
        totalMatches: matchesDB.length,
        confirmedMatches: matchesDB.filter(m => m.status === 'confirmed').length
      }
    });
  }

  // Serve frontend for any other route
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'text/html' },
    body: '<!DOCTYPE html><html><head><title>CCConnect</title></head><body>App loaded. Make sure your frontend is deployed to Netlify as well.</body></html>'
  };
};