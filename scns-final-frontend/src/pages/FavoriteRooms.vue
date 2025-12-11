<template>
  <div class="min-h-screen bg-gray-50 p-4 md:p-6">
    <!-- Header -->
    <div class="max-w-7xl mx-auto mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">My Favorite Rooms</h1>
          <p class="text-gray-600 mt-2">All your bookmarked rooms in one place</p>
        </div>
        <router-link 
          to="/"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          ← Back to Rooms
        </router-link>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="max-w-7xl mx-auto">
      <div class="text-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p class="mt-4 text-gray-600">Loading your favorite rooms...</p>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="favorites.length === 0" class="max-w-7xl mx-auto">
      <div class="text-center py-16 bg-white rounded-xl shadow-sm">
        <div class="w-24 h-24 mx-auto text-gray-300 mb-4">
          <svg class="w-full h-full" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
          </svg>
        </div>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h3>
        <p class="text-gray-600 mb-6 max-w-md mx-auto">
          You haven't added any rooms to your favorites. Browse rooms and click the star icon to add them here.
        </p>
        <router-link 
          to="/"
          class="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
        >
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          Browse Rooms
        </router-link>
      </div>
    </div>

    <!-- Favorites Grid -->
    <div v-else class="max-w-7xl mx-auto">
      <div class="mb-6 flex items-center justify-between">
        <p class="text-gray-600">
          <span class="font-semibold">{{ favorites.length }}</span> 
          {{ favorites.length === 1 ? 'room' : 'rooms' }} in favorites
        </p>
        
        <div class="flex space-x-2">
          <button 
            @click="fetchFavorites"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition flex items-center"
          >
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            Refresh
          </button>
        </div>
      </div>

      <!-- Grid Layout -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="room in favorites" 
          :key="room.roomId"
          class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
        >
          <!-- Room Image/Header -->
          <div class="p-5 border-b">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="text-xl font-bold text-gray-900">{{ room.roomName || 'Unnamed Room' }}</h3>
                <p class="text-gray-600 mt-1">{{ room.building || 'Building not specified' }}</p>
              </div>
              <FavoriteButton 
                :roomId="room.roomId"
                :initialFavorited="true"
                @favorite-toggled="handleFavoriteRemoved(room.roomId)"
              />
            </div>
          </div>

          <!-- Room Details -->
          <div class="p-5">
            <div class="space-y-3">
              <div class="flex items-center text-gray-700">
                <svg class="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
                <span>Capacity: <strong>{{ room.capacity || 'N/A' }}</strong></span>
              </div>
              
              <div class="flex items-center text-gray-700">
                <svg class="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                </svg>
                <span>Type: <strong>{{ room.roomType || 'N/A' }}</strong></span>
              </div>
              
              <div class="flex items-center text-gray-700">
                <svg class="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
                <span>Added: <strong>{{ formatDate(room.favorited_at) }}</strong></span>
              </div>
            </div>

            <!-- Actions -->
            <div class="mt-6 flex space-x-3">
              <button 
                @click="viewRoom(room.roomId)"
                class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-center"
              >
                View Details
              </button>
              <button 
                @click="bookRoom(room.roomId)"
                class="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-center"
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import FavoriteButton from '../components/FavoriteButton.vue';

const router = useRouter();
const favorites = ref([]);
const loading = ref(true);
const API_BASE_URL = 'http://localhost:5000/api';

// Get auth token
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Fetch favorite rooms
const fetchFavorites = async () => {
  const token = getAuthToken();
  
  if (!token) {
    alert('Please login to view favorites');
    router.push('/login');
    return;
  }

  loading.value = true;
  
  try {
    console.log('📥 Fetching favorite rooms...');
    const response = await axios.get(`${API_BASE_URL}/favorites`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.data.success) {
      favorites.value = response.data.favorites || [];
      console.log(`✅ Loaded ${favorites.value.length} favorite rooms`);
    } else {
      console.error('Failed to fetch favorites:', response.data.error);
      favorites.value = [];
    }
  } catch (error) {
    console.error('❌ Error fetching favorites:', error);
    
    if (error.response?.status === 401) {
      alert('Session expired. Please login again.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      router.push('/login');
    } else {
      alert('Failed to load favorites. Please try again.');
    }
    favorites.value = [];
  } finally {
    loading.value = false;
  }
};

// Handle when a room is unfavorited
const handleFavoriteRemoved = (roomId) => {
  console.log(`Room ${roomId} removed from favorites, updating list...`);
  favorites.value = favorites.value.filter(room => room.roomId !== roomId);
};

// Format date
const formatDate = (dateString) => {
  if (!dateString) return 'Recently';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 60) {
    return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  }
};

// View room details
const viewRoom = (roomId) => {
  router.push(`/room/${roomId}`);
};

// Book room
const bookRoom = (roomId) => {
  router.push(`/booking/${roomId}`);
};

// Initialize on mount
onMounted(() => {
  fetchFavorites();
});
</script>

<style scoped>
/* Additional custom styles if needed */
</style>