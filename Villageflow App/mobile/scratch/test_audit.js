const axios = require('axios');

async function test() {
    try {
        const res = await axios.get('https://villageflow.onrender.com/certificates/audit-logs');
        console.log('Audit logs result:', res.data);
    } catch (err) {
        console.error('Audit logs error:', err.response ? err.response.status : err.message);
    }
}

test();
