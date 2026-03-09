const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory database
const db = {
    candidates: [
        { id: 1, name: 'Swarna Roy', department: 'Lecturer, CSE Department', symbol: '📖', symbolName: 'Book', votes: 0, color: '#e94560' },
        { id: 2, name: 'Sumaiya Akter', department: 'Lecturer, CSE Department', symbol: '🌹', symbolName: 'Rose', votes: 0, color: '#4361ee' },
        { id: 3, name: 'Sohely Sajlin', department: 'Lecturer, CSE Department', symbol: '✈️', symbolName: 'Airplane', votes: 0, color: '#00d9a5' },
        { id: 4, name: 'Mazharul Islam', department: 'Lecturer, CSE Department', symbol: '🥭', symbolName: 'Mango', votes: 0, color: '#ffc107' },
        { id: 5, name: 'Jahangir Polash', department: 'Lecturer, CSE Department', symbol: '🦜', symbolName: 'Parrot', votes: 0, color: '#9c27b0' }
    ],
    votes: [],
    voters: new Map(),
    election: {
        title: 'Imperial College of Engineering',
        subtitle: 'College President Election 2026',
        status: 'active'
    }
};

// API Routes
app.get('/api/election', (req, res) => res.json(db.election));
app.get('/api/candidates', (req, res) => res.json(db.candidates));

app.get('/api/results', (req, res) => {
    const totalVotes = db.votes.length;
    const candidates = db.candidates.map(c => ({
        ...c,
        percentage: totalVotes > 0 ? Math.round((c.votes / totalVotes) * 100) : 0
    })).sort((a, b) => b.votes - a.votes);
    
    const isTied = candidates.length >= 2 && candidates[0].votes === candidates[1].votes && candidates[0].votes > 0;
    res.json({ candidates, totalVotes, isTied });
});

app.post('/api/vote', (req, res) => {
    const { email, candidateId, voteId } = req.body;
    if (!email || !candidateId) {
        return res.status(400).json({ success: false, message: 'Email and candidate required' });
    }
    
    if (db.voters.has(email.toLowerCase())) {
        const voter = db.voters.get(email.toLowerCase());
        return res.status(400).json({ success: false, message: 'Already voted', hasVoted: true, votedFor: voter.votedFor });
    }
    
    const candidate = db.candidates.find(c => c.id === candidateId);
    if (!candidate) {
        return res.status(400).json({ success: false, message: 'Candidate not found' });
    }
    
    // Increment candidate votes
    candidate.votes++;
    
    // Use the 8-digit voteId from frontend, or generate one if not provided
    const finalVoteId = voteId || Date.now().toString().slice(-8);
    
    // Store voter
    db.voters.set(email.toLowerCase(), { 
        hasVoted: true, 
        votedFor: candidate.symbol + ' ' + candidate.name, 
        timestamp: new Date().toISOString() 
    });
    
    // Store vote with full details - using the same 8-digit voteId
    db.votes.push({ 
        id: finalVoteId, 
        userEmail: email.toLowerCase(),
        candidateId: candidate.id,
        candidateName: candidate.name,
        candidateDepartment: candidate.department,
        candidateSymbol: candidate.symbol,
        candidateSymbolName: candidate.symbolName,
        timestamp: new Date().toISOString(),
        timestampRaw: Date.now()
    });
    
    const sorted = [...db.candidates].sort((a, b) => b.votes - a.votes);
    const isTied = sorted[0].votes === sorted[1].votes && sorted[0].votes > 0;
    
    res.json({ success: true, message: 'Vote recorded!', voteId: finalVoteId, tie: isTied });
});

app.get('/api/check-vote/:email', (req, res) => {
    const voter = db.voters.get(req.params.email.toLowerCase());
    res.json(voter ? { hasVoted: true, votedFor: voter.votedFor } : { hasVoted: false });
});

app.get('/api/admin/votes', (req, res) => res.json(db.votes));

app.post('/api/casting-vote', (req, res) => {
    const { adminKey, candidateId } = req.body;
    if (adminKey !== 'admin2026casting') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    const candidate = db.candidates.find(c => c.id === candidateId);
    if (!candidate) {
        return res.status(400).json({ success: false, message: 'Candidate not found' });
    }
    candidate.votes++;
    
    // Store casting vote
    db.votes.push({ 
        id: uuidv4(), 
        userEmail: 'CASTING-VOTE',
        candidateId: candidate.id,
        candidateName: candidate.name,
        candidateDepartment: candidate.department,
        candidateSymbol: candidate.symbol,
        candidateSymbolName: candidate.symbolName,
        timestamp: new Date().toISOString(),
        timestampRaw: Date.now()
    });
    
    res.json({ success: true, message: `Casting vote for ${candidate.name}`, winner: candidate });
});

// Admin endpoint to reset all votes
app.post('/api/admin/reset-votes', (req, res) => {
    const { adminKey } = req.body;
    if (adminKey !== 'admin2026') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    
    // Reset candidate votes
    db.candidates.forEach(c => c.votes = 0);
    
    // Clear votes and voters
    db.votes = [];
    db.voters = new Map();
    
    res.json({ success: true, message: 'All votes have been reset' });
});

// Frontend routes - IMPORTANT: Must come BEFORE static middleware
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/login.html', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/vote', (req, res) => res.sendFile(path.join(__dirname, 'vote-with-animation.html')));
app.get('/vote.html', (req, res) => res.sendFile(path.join(__dirname, 'vote-with-animation.html')));
app.get('/results', (req, res) => res.sendFile(path.join(__dirname, 'results.html')));
app.get('/results.html', (req, res) => res.sendFile(path.join(__dirname, 'results.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin-login.html')));
app.get('/admin-login.html', (req, res) => res.sendFile(path.join(__dirname, 'admin-login.html')));
app.get('/admin-dashboard', (req, res) => res.sendFile(path.join(__dirname, 'admin-dashboard.html')));
app.get('/admin-dashboard.html', (req, res) => res.sendFile(path.join(__dirname, 'admin-dashboard.html')));
app.get('/vote-link', (req, res) => res.sendFile(path.join(__dirname, 'vote-link.html')));
app.get('/vote-link.html', (req, res) => res.sendFile(path.join(__dirname, 'vote-link.html')));
app.get('/vote-success', (req, res) => res.sendFile(path.join(__dirname, 'vote-success.html')));
app.get('/vote-success.html', (req, res) => res.sendFile(path.join(__dirname, 'vote-success.html')));
app.get('/voter-dashboard', (req, res) => res.sendFile(path.join(__dirname, 'voter-dashboard.html')));
app.get('/voter-dashboard.html', (req, res) => res.sendFile(path.join(__dirname, 'voter-dashboard.html')));
app.get('/register.html', (req, res) => res.sendFile(path.join(__dirname, 'register.html')));

// Serve static files - This should come LAST
app.use(express.static(__dirname, {
    setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html') || filePath.endsWith('.css') || filePath.endsWith('.js')) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
        }
    }
}));

const os = require('os');

// helper to list local IPv4 addresses (excluding loopback)
function getLocalIPs() {
    const nets = os.networkInterfaces();
    const ips = [];
    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                ips.push(net.address);
            }
        }
    }
    return ips;
}

app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n✅ ICE VOTING SERVER RUNNING`);
    console.log(`   Local:   http://localhost:${PORT}`);
    const localIPs = getLocalIPs();
    if (localIPs.length > 0) {
        localIPs.forEach(ip => console.log(`   Network: http://${ip}:${PORT}`));
    } else {
        console.log(`   Network: http://[YOUR-IP]:${PORT}`);
    }
    console.log();
});
