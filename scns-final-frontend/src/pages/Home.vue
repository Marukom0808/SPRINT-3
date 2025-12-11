<template>
  <div class="home-wrapper">
    <h1 class="home-title">Smart Campus Navigation</h1>
    <p class="home-subtitle">
      Quickly find rooms, labs, and offices in the CICS floors of the Frassati Building.
    </p>

    <!-- Search & Filter -->
    <section class="card search-section">
      <h2 class="section-title">Search & Filter</h2>

      <div class="search-grid">
        <div class="search-with-fav">
          <input
            v-model="search"
            placeholder="Search room name or code"
            class="search-input"
          />

          <!-- ⭐ Favorite toggle -->
          <button
            type="button"
            class="fav-toggle-btn"
            @click="showFavoritesOnly = !showFavoritesOnly"
            :class="{ active: showFavoritesOnly }"
            title="Show Favorites"
          >
            ★
          </button>
        </div>

        <!-- Floor Filter -->
        <select v-model="floorFilter" class="search-input">
          <option value="">All floors</option>
          <option v-for="f in floors" :key="f.id" :value="f.number">
            Floor {{ f.number }}
          </option>
        </select>

        <!-- Type Filter -->
        <select v-model="typeFilter" class="search-input">
          <option value="">All types</option>
          <option v-for="t in roomTypes" :key="t" :value="t">
            {{ t }}
          </option>
        </select>

        <!-- Sort Options -->
        <select v-model="sortBy" class="search-input">
          <option value="floor">Sort by floor</option>
          <option value="name">Sort by name</option>
        </select>
      </div>
    </section>

    <!-- Main Layout -->
    <div class="layout">
      <!-- Results List -->
      <section class="card results-section">
        <div class="results-header">
          <h2 class="section-title">Search Results</h2>
          <span class="results-count">{{ filteredRooms.length }} rooms</span>
        </div>

        <!-- No Results Message -->
        <div v-if="filteredRooms.length === 0" class="no-results">
          No rooms found. Try adjusting your filters.
        </div>

        <!-- Room List -->
        <ul v-else class="results-list">
          <li
            v-for="room in filteredRooms"
            :key="room.id"
            class="room-card"
            :class="{ 'room-card--selected': room.id === selectedRoomId }"
            @click="selectRoom(room)"
          >
            <div class="room-main">
    <h3 class="room-name">{{ room.name }}</h3>
    <!-- CHANGE THIS LINE: -->
    <p class="room-meta">Floor {{ room.floorId }} · <span>{{ room.type }}</span></p>
    <p class="room-description">{{ room.description }}</p>
  </div>

            <div class="room-actions" style="margin-top: 8px;">
  <button
    v-if="isFavorite(getRoomId(room))"
    type="button"
    style="
      background: #ffd700;
      color: #000;
      border: 1px solid #cca300;
      border-radius: 4px;
      padding: 6px 10px;
      font-size: 13px;
      
      cursor: pointer;
      width: 100%;
      text-align: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      line-height: 1.2;
    "
    @click.stop="(event) => toggleFavorite(getRoomId(room), event)"
    title="Remove from favorites"
  >
    ★ Remove favorite
  </button>
  <button
    v-else
    type="button"
    style="
      background: #ffd700;
      color: #000;
      border: 1px solid #cca300;
      border-radius: 4px;
      padding: 6px 10px;
      font-size: 13px;
      
      cursor: pointer;
      width: 100%;
      text-align: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      line-height: 1.2;
    "
    @click.stop="(event) => toggleFavorite(getRoomId(room), event)"
    title="Add to favorites"
  >
    ☆ Add to favorites
  </button>
</div>
          </li>
        </ul>
      </section>

      <!-- Map Panel -->
      <section class="card map-section">
    <div class="map-header">
      <h2 class="section-title">Floor Map</h2>
      <div class="map-floor-tabs">
        <button
          v-for="f in floors"
          :key="f.id"
          type="button"
          class="floor-tab"
          :class="{ 'floor-tab--active': activeFloor === f.number }"
          @click="setActiveFloor(f.number)"
        >
          {{ f.number }}F
        </button>
      </div>
    </div>

          <p class="map-helper">
      Selected floor: <strong>{{ activeFloor }}F</strong>
      <span v-if="selectedRoom">
        · Highlighting: <strong>{{ selectedRoom.name }}</strong>
      </span>
      <span v-if="showRoute">
        · Showing route from elevator
      </span>
    </p>

      <!-- Route Controls -->
     <div class="route-controls" v-if="selectedRoom">
  <button class="route-btn" @click="toggleRoute" :class="{ active: showRoute }">
    {{ showRoute ? 'Hide Route' : 'Show Route from Elevator' }}
  </button>
  <button class="clear-btn" @click="clearRoute" v-if="showRoute">
    Clear
  </button>
</div>
        <!-- Zoom Controls -->
        <div class="map-zoom-controls">
      <button class="zoom-btn" @click="zoomIn">+</button>
      <button class="zoom-btn" @click="zoomOut">−</button>
      <button class="zoom-btn reset" @click="resetZoom">⟳</button>
    </div>

        <!-- Map Display -->
        <div
          class="map-container"
          ref="mapContainer"
          @mousedown="startDrag"
          @mousemove="drag"
          @mouseup="stopDrag"
          @mouseleave="stopDrag"
        >

         <canvas 
        ref="pathCanvas" 
        class="path-canvas"
      ></canvas>


          <!-- Map Image -->
        <img
  v-if="activeFloor && currentMap"
  :src="currentMap"
  class="map-image"
  ref="mapImage"
  @load="initCanvas"
  :style="{
    transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
    transition: isDragging ? 'none' : 'transform 0.12s ease-out'
  }"
/>
        
    

          <!-- No Floor Selected Message -->
          <div v-else-if="!activeFloor" class="map-placeholder">
            <p class="map-placeholder-title">No floor selected</p>
            <p class="map-placeholder-text">Please choose a floor from the tabs above</p>
          </div>

          <!-- Map Missing Message -->
          <div v-else class="map-placeholder">
            <p class="map-placeholder-title">Floor {{ activeFloor }} map coming soon</p>
            <p class="map-placeholder-text">Use the room list on the left to locate your destination.</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<canvas 
        ref="pathCanvas" 
        class="path-canvas"
      ></canvas>


<script setup>
/* VUE */
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import axios from 'axios'; 

/* MAP FILES */
import floor17Map from '@/assets/17th-floor-map.png';
import floor18Map from '@/assets/18th-floor-map.png';
import floor19Map from '@/assets/19th-floor-map.png';
import floor20Map from '@/assets/20th-floor-map.png';

// Refs
const mapImage = ref(null);
const imageNaturalSize = ref({ width: 1080, height: 1350 });
const showRoute = ref(false);
const currentRoute = ref(null);
const pathCanvas = ref(null);
const mapContainer = ref(null);

// API Base URL
const API_BASE_URL = 'http://localhost:5000';

/* ======================
   AUTHENTICATION HELPERS - FIXED VERSION
====================== */
const getAuthToken = () => {
  return localStorage.getItem('token') || localStorage.getItem('authToken');
};

// FIXED: Better user ID extraction
const getCurrentUserId = () => {
  // Try multiple localStorage keys and user object structures
  let userData = null;
  
  // Check 'user' key first
  const userString = localStorage.getItem('user');
  if (userString) {
    try {
      userData = JSON.parse(userString);
      console.log('🔍 Parsed user data from localStorage:', userData);
    } catch (e) {
      console.error('Error parsing user data:', e);
    }
  }
  
  // If no user data, check 'session' key
  if (!userData) {
    const sessionString = localStorage.getItem('session');
    if (sessionString) {
      try {
        userData = JSON.parse(sessionString);
        console.log('🔍 Parsed session data from localStorage:', userData);
      } catch (e) {
        console.error('Error parsing session data:', e);
      }
    }
  }
  
  if (userData) {
    // Try all possible user ID field names
    const userId = userData.userId || userData.id || userData._id || userData.user_id;
    console.log('🔍 Extracted user ID:', userId, 'from fields:', Object.keys(userData));
    return userId;
  }
  
  console.warn('⚠️ No user ID found in localStorage');
  return null;
};

const isUserLoggedIn = computed(() => {
  const token = getAuthToken();
  const userId = getCurrentUserId();
  console.log('🔍 Login check - Token:', !!token, 'User ID:', userId);
  return !!token && !!userId;
});

/* ======================
   MAP ZOOM + DRAG LOGIC
====================== */
const zoom = ref(1);
const minZoom = 0.6;
const maxZoom = 2.6;

const zoomIn = () => { if (zoom.value < maxZoom) zoom.value += 0.1 };
const zoomOut = () => { if (zoom.value > minZoom) zoom.value -= 0.1 };
const resetZoom = () => { zoom.value = 1; panX.value = 0; panY.value = 0 };

const isDragging = ref(false);
const dragStartX = ref(0);
const dragStartY = ref(0);
const panX = ref(0);
const panY = ref(0);

const startDrag = (e) => {
  isDragging.value = true;
  dragStartX.value = e.clientX - panX.value;
  dragStartY.value = e.clientY - panY.value;
};

const drag = (e) => {
  if (!isDragging.value) return;
  panX.value = e.clientX - dragStartX.value;
  panY.value = e.clientY - dragStartY.value;
  
  if (showRoute.value && currentRoute.value) {
    drawRoute();
  }
};

const stopDrag = () => {
  isDragging.value = false;
};

/* ======================
      FLOOR DATA
====================== */
const defaultFloors = [
  { id: 17, number: 17, name: '17th Floor - Classrooms' },
  { id: 18, number: 18, name: '18th Floor - CICS Labs' },
  { id: 19, number: 19, name: '19th Floor - Offices' },
  { id: 20, number: 20, name: '20th Floor - Function Rooms' }
];
const floors = ref([...defaultFloors]);

/* ======================
      ROOM DATA
====================== */
const rooms = ref([]);
const favorites = ref([]);
const search = ref('');
const showFavoritesOnly = ref(false);
const floorFilter = ref('');
const typeFilter = ref('');
const sortBy = ref('floor');
const activeFloor = ref(17);
const selectedRoomId = ref(null);
const isLoading = ref(false);
const roomTypes = ref([]);
const isTogglingFavorite = ref(false);

/* ======================
   ROOM HELPER FUNCTIONS
====================== */
const getRoomId = (room) => {
  const id = room.roomId || room.id;
  return parseInt(id);
};

const getRoomFloor = (room) => {
  return room.floorId || room.floor || room.floor_number || room.floorNumber;
};

const isFavorite = (roomId) => {
  return favorites.value.includes(parseInt(roomId));
};

/* ======================
   DATA LOADING FUNCTIONS
====================== */
const loadRoomsFromBackend = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${API_BASE_URL}/api/rooms`);
    rooms.value = response.data;
    
    // Get unique room types
    const types = [...new Set(rooms.value.map(r => r.type || r.room_type))].sort();
    roomTypes.value = types;

    console.log(`✅ Loaded ${rooms.value.length} rooms`);
  } catch (error) {
    console.error('❌ Error loading rooms:', error);
  } finally {
    isLoading.value = false;
  }
};

/* ======================
   FAVORITES FUNCTIONS - FIXED VERSION
====================== */
// In Home.vue - Update loadFavoritesFromBackend function
const loadFavoritesFromBackend = async () => {
  try {
    const token = getAuthToken();
    const userId = getCurrentUserId();
    
    console.log('📥 Loading favorites - Token:', !!token, 'User ID:', userId);
    
    if (!token || !userId) {
      console.log('User not logged in. Cannot load favorites.');
      favorites.value = [];
      return;
    }
    
    console.log(`📥 Loading favorites for user ID: ${userId}...`);
    const response = await axios.get(`${API_BASE_URL}/api/favorites`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('📥 Favorites API response:', response.data);
    
    // Extract room IDs from response
    let favoriteIds = [];
    
    // Check response structure
    if (response.data && response.data.success) {
      if (Array.isArray(response.data.favorites)) {
        // Extract roomId from each favorite object
        favoriteIds = response.data.favorites.map(fav => fav.roomId);
      }
    }
    
    console.log('📥 Extracted favorite IDs:', favoriteIds);
    
    // Convert to numbers and filter out any invalid values
    favorites.value = favoriteIds
      .map(id => {
        const numId = parseInt(id);
        return isNaN(numId) ? null : numId;
      })
      .filter(id => id !== null);
    
    console.log(`✅ Loaded ${favorites.value.length} favorites:`, favorites.value);
  } catch (error) {
    console.error('❌ Error loading favorites:', error);
    console.error('Error details:', error.response?.data);
    favorites.value = [];
    
    if (error.response?.status === 401) {
      console.log('User not authenticated. Favorites cleared.');
    }
  }
};

// FIXED: Better addToFavorites with user ID debug
const addToFavorites = async (roomId) => {
  try {
    const token = getAuthToken();
    const userId = getCurrentUserId();
    
    console.log('🔍 DEBUG addToFavorites:');
    console.log('   Token exists:', !!token);
    console.log('   User ID from getCurrentUserId():', userId);
    
    // DEBUG: Check localStorage directly
    console.log('   localStorage user:', localStorage.getItem('user'));
    console.log('   localStorage session:', localStorage.getItem('session'));
    
    if (!token) {
      alert('Please login to add favorites');
      return false;
    }
    
    if (!userId) {
      console.error('❌ User ID is null! Checking localStorage...');
      
      // Try to extract user ID directly from token (for debugging)
      try {
        const tokenParts = token.split('.')[1];
        const decoded = JSON.parse(atob(tokenParts));
        console.log('   Decoded token:', decoded);
        console.log('   User ID in token:', decoded.userId || decoded.id);
      } catch (e) {
        console.error('   Could not decode token:', e);
      }
      
      alert('User information not found. Please login again.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('session');
      window.location.href = '/login';
      return false;
    }
    
    console.log('   Making request to:', `${API_BASE_URL}/api/favorites/${roomId}`);
    console.log('   With user ID:', userId);
    
    const response = await axios.post(
      `${API_BASE_URL}/api/favorites/${roomId}`,
      {},
      { 
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        } 
      }
    );
    
    console.log('✅ Add favorite success:', response.data);
    
    const roomIdNum = parseInt(roomId);
    if (!favorites.value.includes(roomIdNum)) {
      favorites.value.push(roomIdNum);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Error adding to favorites:');
    console.error('   Status:', error.response?.status);
    console.error('   Error data:', error.response?.data);
    console.error('   Full error:', error);
    
    if (error.response?.status === 401) {
      alert('Session expired. Please login again.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('session');
      window.location.href = '/login';
    } else if (error.response?.data?.error) {
      alert(error.response.data.error);
    } else if (error.message.includes('Network Error')) {
      alert('Cannot connect to server. Please check if backend is running.');
    } else {
      alert('Failed to add to favorites. Please try again.');
    }
    
    return false;
  }
};

const removeFromFavorites = async (roomId) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      alert('Please login to remove favorites');
      return false;
    }
    
    console.log('Removing favorite:', { roomId, url: `${API_BASE_URL}/api/favorites/${roomId}` });
    
    const response = await axios.delete(
      `${API_BASE_URL}/api/favorites/${roomId}`,
      { 
        headers: { 
          'Authorization': `Bearer ${token}` 
        } 
      }
    );
    
    console.log('✅ Remove favorite success:', response.data);
    
    favorites.value = favorites.value.filter(id => id !== parseInt(roomId));
    
    return true;
  } catch (error) {
    console.error('❌ Error removing from favorites:', error);
    
    if (error.response?.status === 401) {
      alert('Session expired. Please login again.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('session');
      window.location.href = '/login';
    } else if (error.response?.data?.error) {
      alert(error.response.data.error);
    } else {
      alert('Failed to remove from favorites. Please try again.');
    }
    
    return false;
  }
};

const toggleFavorite = async (roomId, event) => {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }

  console.log('Toggle favorite - Room ID:', roomId);
  
  if (!roomId) {
    console.error('Error: roomId is undefined!');
    return;
  }
  
  const token = getAuthToken();
  if (!token) {
    alert('Please login to manage favorites');
    return;
  }
  
  isTogglingFavorite.value = true;
  
  try {
    if (isFavorite(roomId)) {
      await removeFromFavorites(roomId);
    } else {
      await addToFavorites(roomId);
    }
  } finally {
    isTogglingFavorite.value = false;
  }
};

const toggleFavoritesFilter = () => {
  if (!isUserLoggedIn.value) {
    alert('Please login to view your favorite rooms');
    return;
  }
  
  if (!showFavoritesOnly.value && favorites.value.length === 0) {
    alert('You don\'t have any favorite rooms yet. Add some rooms to your favorites first!');
    return;
  }
  
  showFavoritesOnly.value = !showFavoritesOnly.value;
};

/* ======================
   ROUTE FUNCTIONS
====================== */
const initCanvas = () => {
  if (!pathCanvas.value || !mapContainer.value) return;
  
  const container = mapContainer.value;
  pathCanvas.value.width = container.clientWidth;
  pathCanvas.value.height = container.clientHeight;
  
  if (showRoute.value && currentRoute.value) {
    drawRoute();
  }
};

const getScaleFactor = () => {
  if (!mapContainer.value || !mapImage.value) return { x: 1, y: 1 };
  
  const displayedWidth = mapImage.value.clientWidth;
  const displayedHeight = mapImage.value.clientHeight;
  
  return {
    x: displayedWidth / 1080,
    y: displayedHeight / 1350
  };
};

const toCanvasCoordinates = (point) => {
  const scale = getScaleFactor();
  const container = mapContainer.value;
  const image = mapImage.value;
  
  if (!container || !image) return { x: 0, y: 0 };
  
  const containerWidth = container.clientWidth;
  const containerHeight = container.clientHeight;
  const imageWidth = image.clientWidth * zoom.value;
  const imageHeight = image.clientHeight * zoom.value;
  
  const left = (containerWidth - imageWidth) / 2 + panX.value;
  const top = (containerHeight - imageHeight) / 2 + panY.value;
  
  return {
    x: (point.x * scale.x * zoom.value) + left,
    y: (point.y * scale.y * zoom.value) + top
  };
};

const drawRoute = () => {
  if (!pathCanvas.value || !currentRoute.value) return;
  
  const ctx = pathCanvas.value.getContext('2d');
  ctx.clearRect(0, 0, pathCanvas.value.width, pathCanvas.value.height);
  
  const route = currentRoute.value;
  if (!route.path) return;
  
  const canvasPoints = route.path.map(point => toCanvasCoordinates(point));
  
  ctx.beginPath();
  ctx.moveTo(canvasPoints[0].x, canvasPoints[0].y);
  
  for (let i = 1; i < canvasPoints.length; i++) {
    ctx.lineTo(canvasPoints[i].x, canvasPoints[i].y);
  }
  
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  
  // Draw points
  drawPoint(ctx, canvasPoints[0], '#10b981', 'Elevator');
  drawPoint(ctx, canvasPoints[canvasPoints.length - 1], '#ef4444', selectedRoom.value?.name || 'Room');
};

const drawPoint = (ctx, point, color, label) => {
  ctx.beginPath();
  ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  
  if (label) {
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(label, point.x, point.y - 15);
  }
};

const setActiveFloor = (floorNumber) => {
  console.log('Setting active floor to:', floorNumber);
  activeFloor.value = floorNumber;
  selectedRoomId.value = null;
  clearRoute();
};

const clearRoute = () => {
  showRoute.value = false;
  currentRoute.value = null;
  if (pathCanvas.value) {
    const ctx = pathCanvas.value.getContext('2d');
    ctx.clearRect(0, 0, pathCanvas.value.width, pathCanvas.value.height);
  }
};

const toggleRoute = async () => {
  if (!selectedRoomId.value) {
    console.error('No room selected!');
    return;
  }
  
  if (showRoute.value) {
    clearRoute();
  } else {
    try {
      console.log('Sending request to backend:', {
        url: `${API_BASE_URL}/api/pathfinding/route`,
        endRoomId: selectedRoomId.value
      });
      
      const response = await axios.post(`${API_BASE_URL}/api/pathfinding/route`, {
        endRoomId: selectedRoomId.value
      }, {
        headers: { 'Content-Type': 'application/json' }
      });
      
      console.log('Backend response:', response.data);
      
      if (response.data.success) {
        currentRoute.value = response.data;
        showRoute.value = true;
        await nextTick();
        drawRoute();
      }
    } catch (error) {
      console.error('Error details:', error.response?.data);
      alert('Could not calculate route. Check console for details.');
    }
  }
};

/* ======================
   COMPUTED PROPERTIES
====================== */
const favoriteRooms = computed(() => {
  return rooms.value.filter(room => favorites.value.includes(getRoomId(room)));
});

const filteredRooms = computed(() => {
  let list = [...rooms.value];

  // Show favorites only
  if (showFavoritesOnly.value) {
    list = list.filter(room => isFavorite(getRoomId(room)));
  }

  // Search filter
  if (search.value.trim()) {
    const query = search.value.toLowerCase();
    list = list.filter(room => 
      (room.name && room.name.toLowerCase().includes(query)) || 
      (room.code && room.code.toLowerCase().includes(query)) ||
      (room.room_name && room.room_name.toLowerCase().includes(query)) ||
      (room.room_number && room.room_number.toLowerCase().includes(query))
    );
  }

  // Floor filter - using getRoomFloor helper
  if (floorFilter.value) {
    list = list.filter(room => getRoomFloor(room) == floorFilter.value);
  }

  // Type filter
  if (typeFilter.value) {
    list = list.filter(room => (room.type || room.room_type) === typeFilter.value);
  }

  // Sort - using getRoomFloor helper
  if (sortBy.value === 'floor') {
    list.sort((a, b) => 
      (getRoomFloor(a) || 0) - (getRoomFloor(b) || 0) || 
      (a.name || a.room_name || '').localeCompare(b.name || b.room_name || '')
    );
  } else if (sortBy.value === 'name') {
    list.sort((a, b) => (a.name || a.room_name || '').localeCompare(b.name || b.room_name || ''));
  }

  return list;
});

const currentMap = computed(() => {
  if (activeFloor.value === 17) return floor17Map;
  if (activeFloor.value === 18) return floor18Map;
  if (activeFloor.value === 19) return floor19Map;
  if (activeFloor.value === 20) return floor20Map;
  return null;
});

const selectedRoom = computed(() => {
  return rooms.value.find(room => getRoomId(room) === selectedRoomId.value);
});

/* ======================
   EVENT HANDLERS
====================== */
const selectRoom = (room) => {
  console.log('Selected room:', {
    room,
    roomId: getRoomId(room),
    floor: getRoomFloor(room)
  });
  
  selectedRoomId.value = getRoomId(room);
  activeFloor.value = getRoomFloor(room);
  clearRoute();
};

/* ======================
   INITIALIZATION
====================== */
onMounted(async () => {
  console.log('=== Initializing Application ===');
  console.log('API URL:', API_BASE_URL);
  
  // Debug localStorage
  console.log('🔍 localStorage contents:');
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    console.log(`   ${key}:`, localStorage.getItem(key));
  }
  
  // Load data
  await loadRoomsFromBackend();
  await loadFavoritesFromBackend();
  
  console.log('=== Application Ready ===');
  console.log('Is user logged in:', isUserLoggedIn.value);
  console.log('Favorite rooms count:', favorites.value.length);
  
  window.addEventListener('resize', initCanvas);
});

// Watch for changes in user login status
watch(isUserLoggedIn, (newValue) => {
  if (newValue) {
    // User logged in, reload favorites
    loadFavoritesFromBackend();
  } else {
    // User logged out, clear favorites
    favorites.value = [];
    showFavoritesOnly.value = false;
  }
});

// Watch for room selection changes
watch(selectedRoomId, (newRoomId) => {
  if (newRoomId) {
    console.log('Room selected:', newRoomId);
  }
});
</script>


<style scoped>
.home-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.home-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #111827;
}

.home-subtitle {
  font-size: 0.95rem;
  color: #6b7280;
  margin-bottom: 4px;
}

.dark .home-title {
  color: #f9fafb;
}

.dark .home-subtitle {
  color: #9ca3af;
}

.card {
  background-color: #ffffff;
  border-radius: 18px;
  padding: 16px 18px;
  border: 1px solid #e5e7eb;
}

.dark .card {
  background-color: #020617;
  border-color: #1f2937;
}

/* Fix shrinking of the entire page */
.search-section {
  width: 100%;
  min-width: 900px; /* <-- THIS stops page from shrinking */
  box-sizing: border-box;
}


.section-title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: #111827;
}

.dark .section-title {
  color: #f9fafb;
}

.search-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 10px;
  width: 100%;
}

.search-input {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 0.9rem;
  background-color: #f9fafb;
  color: #111827;
}

.search-input:focus {
  outline: none;
  border-color: #facc15;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.4);
}

.dark .search-input {
  background-color: #020617;
  border-color: #4b5563;
  color: #f9fafb;
}

/* LAYOUT — results smaller, map bigger */
.layout {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.3fr);
  gap: 18px;
  margin-top: 10px;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
}

/* --- RESULTS --- */
.results-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.results-count {
  font-size: 0.8rem;
  color: #6b7280;
}

.dark .results-count {
  color: #9ca3af;
}

.results-list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-height: 420px;
  overflow-y: auto;
}

.room-card {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 6px;
  border-bottom: 1px solid #e5e7eb;
  cursor: pointer;
}

.room-card:last-child {
  border-bottom: none;
}

.room-card--selected {
  background-color: #fffbeb;
}

.dark .room-card {
  border-bottom-color: #1f2937;
}

.dark .room-card--selected {
  background-color: rgba(250, 204, 21, 0.12);
}

.room-main {
  flex: 1;
}

.room-name {
  font-size: 0.95rem;
  font-weight: 600;
  color: #111827;
}

.dark .room-name {
  color: #bac4d8;
}

.room-code {
  font-size: 0.9rem;
  color: #6b7280;
}

.dark .room-code {
  color: #a6b7d8;
}

.room-description {
  font-size: 0.8rem;
  color: #4b5563;
  margin-top: 4px;
}

/* --- MAP SECTION --- */
.map-section {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: hidden;
}

.map-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.map-floor-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.floor-tab {
  font-size: 0.8rem;
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background-color: #f9fafb;
  cursor: pointer;
}

.floor-tab--active {
  background-color: #facc15;
  border-color: #facc15;
  color: #111827;
}

.dark .floor-tab {
  background-color: #020617;
  border-color: #4b5563;
  color: #e5e7eb;
}

.dark .floor-tab--active {
  background-color: #facc15;
  color: #111827;
}

.map-helper {
  font-size: 0.8rem;
  color: #6b7280;
}

.dark .map-helper {
  color: #9ca3af;
}

.map-container {
  position: relative;
  border-radius: 14px;
  border: 1px dashed #e5e7eb;
  background-color: #f9fafb;
  overflow: hidden;
  height: 420px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.map-container:active {
  cursor: grabbing;
}

.dark .map-container {
  border-color: #1f2937;
  background-color: #020617;
}

.map-image {
  user-select: none;
  cursor: grab;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  transform-origin: center center;
}

.map-image:active {
  cursor: auto;
}


.map-zoom-controls {
  position: absolute;
  top: 60px;
  /* moved down so it does NOT overlap floor tabs */
  right: 14px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6px;
  z-index: 20;
}


.zoom-btn {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  background-color: #ffffff;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zoom-btn:hover {
  background-color: #f3f4f6;
}

.zoom-btn.reset {
  font-size: 16px;
}

.dark .zoom-btn {
  background-color: #020617;
  border-color: #4b5563;
  color: #e5e7eb;
}

.room-btn {
  font-size: 0.75rem;
  padding: 6px 6px;
}


/* PLACEHOLDER */
.map-placeholder-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #111827;
}

.map-placeholder-text {
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 2px;
}

.dark .map-placeholder-title {
  color: #f9fafb;
}

.dark .map-placeholder-text {
  color: #9ca3af;
}

.map-path-overlay {
  pointer-events: none;
}

/* FIXES THE ENTIRE DRAGGING ISSUE */
.map-container {
  position: relative;
}

.search-with-fav {
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;        /* ← CRITICAL: prevents grid overflow */
}

/* Input expands fully */
.search-with-fav .search-input {
  flex: 1;
  min-width: 0;        /* ← CRITICAL */
}

/* Star button should NOT affect grid width */
.fav-toggle-btn {
  flex-shrink: 0;       /* ← prevents shrinking input */
  padding: 4px 8px;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  margin-left: 8px;
  font-size: 18px;
  cursor: pointer;
}

/* Active state of star */
.fav-toggle-btn.active {
  background: #facc15;
  border-color: #eab308;
  color: #111827;
}

.dark .fav-toggle-btn {
  background: #020617;
  border-color: #4b5563;
  color: #e5e7eb;
}

.dark .fav-toggle-btn.active {
  background: #facc15;
  color: #111827;
}

/* Add to your styles */
.path-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 10;
}

.route-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.route-btn {
  padding: 8px 16px;
  background-color: #facc15;
  color: #111827;
  border: 1px solid #eab308;
  border-radius: 8px;
  cursor: pointer;
}

.clear-btn {
  padding: 8px 16px;
  background-color: #ef4444;
  color: white;
  border: 1px solid #dc2626;
  border-radius: 8px;
  cursor: pointer;
}

/* Update map-container */
.map-container {
  position: relative; /* Add this */
}
</style>
