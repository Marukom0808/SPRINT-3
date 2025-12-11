// test-auth.js
console.log('=== Testing Authentication System ===\n');

// Test 1: Check JWT library
console.log('1. Testing JWT library...');
try {
  const jwt = require('jsonwebtoken');
  console.log('   ✅ JWT library loaded');
} catch (error) {
  console.log('   ❌ Error loading JWT:', error.message);
}

// Test 2: Create a test token
console.log('\n2. Creating test token...');
try {
  const jwt = require('jsonwebtoken');
  const testPayload = { 
    userId: 1, 
    username: 'testuser',
    roleId: 1 
  };
  const token = jwt.sign(testPayload, 'test-secret-key', { expiresIn: '1h' });
  console.log('   ✅ Token created (first 30 chars):', token.substring(0, 30) + '...');
  console.log('   ✅ Token length:', token.length, 'characters');
  
  // Verify the token
  const decoded = jwt.verify(token, 'test-secret-key');
  console.log('   ✅ Token verified successfully');
  console.log('   ✅ Decoded payload:', decoded);
  console.log('   ✅ Has userId?', !!decoded.userId, '(value:', decoded.userId, ')');
} catch (error) {
  console.log('   ❌ Error with JWT:', error.message);
}

// Test 3: Check authMiddleware
console.log('\n3. Testing authMiddleware...');
try {
  const authMiddleware = require('./middleware/authMiddleware');
  console.log('   ✅ authMiddleware loaded successfully');
  console.log('   ✅ Type:', typeof authMiddleware);
} catch (error) {
  console.log('   ❌ Error loading authMiddleware:', error.message);
  console.log('   ❌ Error details:', error);
}

// Test 4: Check database connection (optional)
console.log('\n4. Testing database connection...');
try {
  const db = require('./config/database');
  console.log('   ✅ Database config loaded');
} catch (error) {
  console.log('   ⚠️ Database config error (might be expected):', error.message);
}

console.log('\n=== Test Complete ===');