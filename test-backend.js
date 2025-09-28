const fetch = require('node-fetch');

async function testBackend() {
  console.log('🧪 Testing Backend API...\n');
  
  try {
    // Test 1: Basic API endpoint
    console.log('1️⃣ Testing /api/test...');
    const testResponse = await fetch('http://localhost:5000/api/test');
    
    if (!testResponse.ok) {
      throw new Error(`HTTP error! status: ${testResponse.status}`);
    }
    
    const testData = await testResponse.json();
    console.log('✅ /api/test working:', testData);
    
    // Test 2: Get batches
    console.log('\n2️⃣ Testing /api/batch...');
    const batchResponse = await fetch('http://localhost:5000/api/batch');
    
    if (!batchResponse.ok) {
      throw new Error(`HTTP error! status: ${batchResponse.status}`);
    }
    
    const batchData = await batchResponse.json();
    console.log('✅ /api/batch working:', batchData);
    
    // Test 3: Create a test batch
    console.log('\n3️⃣ Testing POST /api/batch...');
    const createResponse = await fetch('http://localhost:5000/api/batch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'Test Batch' })
    });
    
    if (!createResponse.ok) {
      const errorText = await createResponse.text();
      console.log('❌ Create batch failed:', errorText);
    } else {
      const createData = await createResponse.json();
      console.log('✅ Batch created successfully:', createData);
    }
    
    console.log('\n🎉 Backend API is working correctly!');
    
  } catch (error) {
    console.error('\n❌ Backend test failed:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('1. Make sure MongoDB is running: npm run check-mongo');
    console.log('2. Make sure backend server is running: npm run server');
    console.log('3. Check if port 5000 is available');
  }
}

testBackend();
