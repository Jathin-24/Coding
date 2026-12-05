import axios from 'axios';
import { generateToken } from '../middleware/auth.js'; // Helper if needed, or mock login

const API_URL = 'http://localhost:3000/api';

async function runDemo() {
    try {
        console.log('🚀 Starting Tool Submission Demo...\n');

        // 1. Register User
        const userEmail = `demo.user.${Date.now()}@example.com`;
        console.log(`👤 Registering user: ${userEmail}`);

        let token;
        try {
            const registerRes = await axios.post(`${API_URL}/auth/register`, {
                email: userEmail,
                username: `demouser_${Date.now()}`,
                password: 'password123'
            });
            token = registerRes.data.token;
            console.log('✅ User registered successfully!');
        } catch (e) {
            console.log('⚠️  User might already exist, trying login...');
            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: userEmail,
                password: 'password123'
            });
            token = loginRes.data.token;
        }

        // 2. Submit Tool (PostgreSQL)
        const toolData = {
            tool_id: 'postgresql',
            name: 'PostgreSQL',
            description: 'The World\'s Most Advanced Open Source Relational Database',
            icon: '🐘',
            category: 'Databases',
            versions: [{
                version: '16.1',
                commands: {
                    win32: 'winget install PostgreSQL.PostgreSQL',
                    darwin: 'brew install postgresql@16',
                    linux: 'sudo apt install postgresql-16'
                }
            }]
        };

        console.log('\n📦 Submitting Tool:', toolData.name);
        console.log('   Category:', toolData.category);
        console.log('   Commands:', toolData.versions[0].commands);

        const submitRes = await axios.post(`${API_URL}/tools/submit`, toolData, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('\n✅ Tool Submitted Successfully!');
        console.log('--------------------------------------------------');
        console.log('Status: \x1b[33m%s\x1b[0m', submitRes.data.tool.status.toUpperCase()); // Yellow text
        console.log('Message:', submitRes.data.message);
        console.log('--------------------------------------------------');

        console.log('\n👀 Next Steps:');
        console.log('1. Admin logs into Dashboard');
        console.log('2. Sees "PostgreSQL" in Pending list');
        console.log('3. Clicks "Approve"');
        console.log('4. Tool becomes available in CLI via `setupx get postgresql`');

    } catch (error) {
        console.error('❌ Demo Failed:', error.response ? error.response.data : error.message);
    }
}

runDemo();
