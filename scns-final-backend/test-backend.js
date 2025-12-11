// test-backend-fixed.js
const axios = require('axios');

const API_BASE = 'http://localhost:5000';

async function testBackend() {
  console.log('🧪 Testing Your Backend API...\n');
  
  let allTestsPassed = true;
  
  try {
    // 1. Test health endpoint (it's at /health not /api/health)
    console.log('1. 📡 Testing health endpoint...');
    try {
      const health = await axios.get(`${API_BASE}/health`);
      console.log('   ✅ Health:', health.data.status);
      console.log('   Timestamp:', health.data.timestamp);
    } catch (error) {
      console.log('   ❌ Health check failed:', error.message);
      allTestsPassed = false;
    }
    
    // 2. Test API test endpoint
    console.log('\n2. 🧪 Testing API test endpoint...');
    try {
      const test = await axios.get(`${API_BASE}/api/test`);
      console.log('   ✅ API Test:', test.data.message);
    } catch (error) {
      console.log('   ❌ API test failed:', error.message);
      allTestsPassed = false;
    }
    
    // 3. Test rooms endpoint
    console.log('\n3. 🏢 Testing rooms endpoint...');
    try {
      const rooms = await axios.get(`${API_BASE}/api/rooms`);
      console.log('   ✅ Found', rooms.data.length, 'rooms');
      
      const roomsWithCoords = rooms.data.filter(r => r.coordinates);
      console.log('   ✅', roomsWithCoords.length, 'rooms have coordinates');
      
      if (rooms.data.length > 0) {
        console.log('   Sample room:', {
          id: rooms.data[0].roomId,
          name: rooms.data[0].name,
          floor: rooms.data[0].floorId,
          coordinates: rooms.data[0].coordinates
        });
      }
    } catch (error) {
      console.log('   ❌ Rooms endpoint failed:', error.response?.data?.error || error.message);
      allTestsPassed = false;
    }
    
    // 4. Test favorites endpoint
    console.log('\n4. ⭐ Testing favorites for user 1...');
    try {
      const favorites = await axios.get(`${API_BASE}/api/favorites/1`);
      console.log('   ✅ User 1 has', favorites.data.length, 'favorites');
      
      if (favorites.data.length > 0) {
        console.log('   Sample favorite:', favorites.data[0].name);
      }
    } catch (error) {
      console.log('   ❌ Favorites endpoint failed:', error.response?.data?.error || error.message);
      allTestsPassed = false;
    }
    
    // 5. Test favorite operations
    console.log('\n5. 🔄 Testing favorite add/remove...');
    try {
      // First check if room 2243 exists in favorites
      const initialFavorites = await axios.get(`${API_BASE}/api/favorites/1`);
      const alreadyFavorite = initialFavorites.data.some(f => f.roomId === 2243);
      
      if (!alreadyFavorite) {
        // Add a favorite
        const addResponse = await axios.post(`${API_BASE}/api/favorites`, {
          userId: 1,
          roomId: 2243
        });
        console.log('   ✅ Add favorite:', addResponse.data.message);
      } else {
        console.log('   ℹ️  Room 2243 is already a favorite');
      }
      
      // Verify it was added
      const afterAdd = await axios.get(`${API_BASE}/api/favorites/1`);
      const isInFavorites = afterAdd.data.some(f => f.roomId === 2243);
      console.log('   ✅ Verified in favorites:', isInFavorites);
      
      // Remove the favorite
      const deleteResponse = await axios.delete(`${API_BASE}/api/favorites/1/2243`);
      console.log('   ✅ Remove favorite:', deleteResponse.data.message);
      
      // Verify it was removed
      const afterRemove = await axios.get(`${API_BASE}/api/favorites/1`);
      const isRemoved = !afterRemove.data.some(f => f.roomId === 2243);
      console.log('   ✅ Verified removed from favorites:', isRemoved);
      
    } catch (error) {
      console.log('   ❌ Favorite operations failed:', error.response?.data?.error || error.message);
      allTestsPassed = false;
    }
    
    // 6. Test pathfinding
    console.log('\n6. 🗺️  Testing pathfinding...');
    try {
      const route = await axios.post(`${API_BASE}/api/pathfinding/route`, {
        startRoomId: 2243,
        endRoomId: 2245
      });
      console.log('   ✅ Route calculated successfully');
      console.log('   Route:', route.data.rooms?.start?.name || 'Unknown', '→', route.data.rooms?.end?.name || 'Unknown');
      console.log('   Distance:', route.data.distance, 'pixels');
      console.log('   Floor:', route.data.floor);
    } catch (error) {
      console.log('   ❌ Pathfinding failed:', error.response?.data?.error || error.message);
      allTestsPassed = false;
    }
    
    // 7. Test room search
    console.log('\n7. 🔍 Testing room search...');
    try {
      const search = await axios.get(`${API_BASE}/api/rooms/search?q=Classroom`);
      console.log('   ✅ Search found', search.data.length, 'Classrooms');
    } catch (error) {
      console.log('   ❌ Search failed:', error.response?.data?.error || error.message);
      allTestsPassed = false;
    }
    
    // Final results
    console.log('\n' + '='.repeat(50));
    if (allTestsPassed) {
      console.log('🎉 All tests passed! Backend is ready.');
    } else {
      console.log('⚠️  Some tests failed. Check the errors above.');
    }
    console.log('='.repeat(50));
    
    // Show all available endpoints
    console.log('\n📋 Available endpoints:');
    console.log('   GET  http://localhost:5000/health');
    console.log('   GET  http://localhost:5000/api/test');
    console.log('   GET  http://localhost:5000/api/rooms');
    console.log('   GET  http://localhost:5000/api/favorites/:userId');
    console.log('   POST http://localhost:5000/api/favorites');
    console.log('   POST http://localhost:5000/api/pathfinding/route');
    
  } catch (error) {
    console.error('\n💥 Critical error:', error.message);
    console.log('Make sure your backend server is running!');
    console.log('Run: node server.js');
    console.log('\nThen test manually in browser:');
    console.log('1. http://localhost:5000/health');
    console.log('2. http://localhost:5000/api/test');
    console.log('3. http://localhost:5000/api/rooms');
  }
}

// Run the tests
testBackend();