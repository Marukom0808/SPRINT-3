<template>
  <div class="admin-container" v-if="isAdmin">
    <h1 class="admin-title">Admin Dashboard</h1>
    <p class="admin-subtitle">
      Manage floors, rooms, and review feedback submissions.
    </p>

    <!-- Floor Management -->
    <section class="card section-block">
      <div class="section-header">
        <h2 class="section-title">Floor Management</h2>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Floor</th>
            <th>Name / Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in floors" :key="f.id">
            <td>{{ f.number }}F</td>
            <td>
              <input
                v-model="f.name"
                class="input-field"
                @change="saveFloors"
              />
            </td>
            <td class="cell-actions">
              <button
                type="button"
                class="btn btn-outline btn-small"
                @click="saveFloorChanges(f)"
              >
                Save
              </button>
              <button
                type="button"
                class="btn btn-outline btn-small"
                @click="removeFloor(f.id)"
              >
                <img src="@/assets/delete-icon.png" alt="Delete" class="delete-icon" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="inline-form">
        <input
          v-model="newFloorNumber"
          type="number"
          min="1"
          placeholder="Floor number"
          class="input-field"
        />
        <input
          v-model="newFloorName"
          type="text"
          placeholder="Floor name / description"
          class="input-field"
        />
        <button
          type="button"
          class="btn btn-primary"
          @click="addFloor"
        >
          Add floor
        </button>
      </div>
    </section>

    <!-- Room Management -->
    <section class="card section-block">
      <div class="section-header">
        <h2 class="section-title">Room Management</h2>
      </div>

      <!-- Filter by Floor -->
      <div class="filter-section">
        <label for="floorFilter" class="filter-label">Filter by Floor</label>
        <select v-model="selectedFloor" id="floorFilter" class="filter-select">
          <option value="">All Floors</option>
          <option v-for="f in floors" :key="f.id" :value="f.number">
            {{ f.number }}F
          </option>
        </select>
      </div>

      <!-- Rooms List -->
      <table class="table room-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Type</th>
            <th>Floor</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in filteredRooms" :key="r.id">
            <td>
              <input
                v-model="r.code"
                class="input-field"
                :disabled="!r.isEditing"
              />
            </td>
            <td>
              <input
                v-model="r.name"
                class="input-field"
                :disabled="!r.isEditing"
              />
            </td>
            <td>
              <input
                v-model="r.type"
                class="input-field"
                :disabled="!r.isEditing"
              />
            </td>
            <td>
              <input
                v-model.number="r.floor"
                type="number"
                class="input-field"
                :disabled="!r.isEditing"
              />
            </td>
            <td class="cell-actions">
              <button
                v-if="!r.isEditing"
                type="button"
                class="btn btn-outline btn-small"
                @click="editRoom(r.id)"
              >
                Edit
              </button>

              <button
                v-if="r.isEditing"
                type="button"
                class="btn btn-outline btn-small"
                @click="saveRoomChanges(r)"
              >
                Save
              </button>

              <button
                type="button"
                class="btn btn-outline btn-small"
                @click="removeRoom(r.id)"
              >
                <img src="@/assets/delete-icon.png" alt="Delete" class="delete-icon" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="inline-form">
        <input
          v-model="newRoomCode"
          placeholder="Code e.g. 1803"
          class="input-field"
        />
        <input
          v-model="newRoomName"
          placeholder="Name e.g. Computer Lab 1803"
          class="input-field"
        />
        <input
          v-model="newRoomType"
          placeholder="Type e.g. Computer Laboratory"
          class="input-field"
        />
        <input
          v-model.number="newRoomFloor"
          type="number"
          placeholder="Floor"
          class="input-field"
        />
        <button
          type="button"
          class="btn btn-primary"
          @click="addRoom"
        >
          Add room
        </button>
      </div>
    </section>
  </div>

  <div v-else class="admin-container">
    <h1 class="admin-title">Admin Dashboard</h1>
    <p class="admin-subtitle">
      You do not have permission to view this page. Please login with an admin
      account.
    </p>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// API base URL
const API_BASE_URL = 'http://localhost:5000/api'

// State
const floors = ref([])
const rooms = ref([])

const newFloorNumber = ref('')
const newFloorName = ref('')
const newRoomCode = ref('')
const newRoomName = ref('')
const newRoomType = ref('')
const newRoomFloor = ref(null)
const selectedFloor = ref('')

// Session management
const session = ref(null)

// Check if user is admin - MATCHING Profile.vue structure
const isAdmin = computed(() => {
  // Load session directly from localStorage like Profile.vue does
  const sessionData = JSON.parse(localStorage.getItem('session') || 'null')
  
  if (!sessionData) {
    console.log('No session data found in localStorage')
    return false
  }
  
  console.log('Session data from localStorage:', sessionData)
  
  // Check roleId in session object (Profile.vue uses session.roleId directly)
  const roleId = sessionData.roleId || sessionData.role_id
  
  console.log('Role ID from session:', roleId)
  
  return roleId === 2 || roleId === '2'
})

// Watch for admin status changes
watch(isAdmin, (newVal) => {
  console.log('isAdmin changed to:', newVal)
  if (!newVal && session.value !== null) {
    router.push('/')
  }
})

// Get auth token - MATCHING Profile.vue structure
const getAuthToken = () => {
  // Profile.vue checks multiple localStorage locations
  const token = localStorage.getItem('token') || 
                 localStorage.getItem('auth_token') || 
                 localStorage.getItem('jwt_token') ||
                 localStorage.getItem('access_token')
  
  console.log('Token from localStorage:', token ? `Found (${token.substring(0, 20)}...)` : 'Not found')
  console.log('All localStorage keys:', Object.keys(localStorage))
  
  return token
}

// API Helper function - SIMPLIFIED like Profile.vue
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken()
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
    console.log(`Request to ${endpoint} with Authorization header`)
  } else {
    console.error(`No token found for request to ${endpoint}`)
    // Don't throw here, let backend handle auth failure
  }
  
  try {
    console.log(`Making ${options.method || 'GET'} request to ${API_BASE_URL}${endpoint}`)
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    })
    
    console.log(`Response from ${endpoint}:`, response.status)
    
    if (response.status === 401) {
      const errorText = await response.text()
      console.error('401 Unauthorized:', errorText)
      throw new Error('Authentication required')
    }
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error(`HTTP ${response.status}:`, errorText)
      throw new Error(`Request failed: ${response.status}`)
    }
    
    const data = await response.json()
    console.log(`Success response from ${endpoint}:`, data)
    return data
    
  } catch (error) {
    console.error(`Request to ${endpoint} failed:`, error)
    throw error
  }
}

// Load data functions
const loadFloors = async () => {
  try {
    console.log('Loading floors...')
    const data = await apiRequest('/floors')
    floors.value = data.map(floor => ({
      id: floor.floorId,
      number: floor.number,
      name: `${floor.number}F - Floor ${floor.number}`
    }))
    console.log('Floors loaded:', floors.value.length)
  } catch (error) {
    console.error('Failed to load floors:', error)
    floors.value = []
  }
}

const loadRooms = async () => {
  try {
    console.log('Loading rooms...')
    const data = await apiRequest('/rooms')
    rooms.value = data.map(room => ({
      id: room.roomId,
      code: room.name?.split(' ')[0] || '',
      name: room.name,
      type: room.type,
      floor: room.floorId,
      description: '',
      isEditing: false,
      coordinates: room.coordinates
    }))
    console.log('Rooms loaded:', rooms.value.length)
  } catch (error) {
    console.error('Failed to load rooms:', error)
    rooms.value = []
  }
}

// Initialize component - SIMPLIFIED like Profile.vue
onMounted(async () => {
  console.log('=== AdminDashboard mounted ===')
  
  // Load session directly from localStorage like Profile.vue
  const sessionData = JSON.parse(localStorage.getItem('session') || 'null')
  session.value = sessionData
  
  console.log('Session loaded from localStorage:', session.value)
  console.log('Token available:', getAuthToken() ? 'YES' : 'NO')
  
  // Check if user is admin
  if (!isAdmin.value) {
    console.log('User is not admin, redirecting to home...')
    router.push('/')
    return
  }
  
  console.log('User is admin, loading data...')
  
  // Load data
  try {
    await Promise.all([loadFloors(), loadRooms()])
  } catch (error) {
    console.error('Error loading data:', error)
  }
})

// Debug function like Profile.vue
const debugSession = () => {
  console.log('=== DEBUG SESSION ===')
  
  // Check localStorage directly like Profile.vue
  const sessionData = JSON.parse(localStorage.getItem('session') || 'null')
  const token = getAuthToken()
  
  console.log('Session from localStorage:', sessionData)
  console.log('Token from localStorage:', token)
  console.log('Token preview:', token ? token.substring(0, 50) + '...' : 'None')
  console.log('All localStorage:', Object.keys(localStorage))
  
  // Decode token if available
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      console.log('Token payload:', payload)
    } catch (e) {
      console.error('Error decoding token:', e)
    }
  }
}

// Test API with current token
const testAPI = async () => {
  console.log('=== TESTING API ===')
  const token = getAuthToken()
  
  if (!token) {
    console.error('No token available for test')
    return
  }
  
  try {
    // Test floors endpoint
    const response = await fetch(`${API_BASE_URL}/floors`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    console.log('Floors test:', response.status, response.statusText)
    
    if (response.ok) {
      const data = await response.json()
      console.log('Floors data:', data)
    }
  } catch (error) {
    console.error('API test failed:', error)
  }
}

// Floor CRUD operations
const saveFloorChanges = async (floor) => {
  try {
    console.log('Saving floor changes...')
    await apiRequest(`/floors/${floor.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        number: floor.number,
        buildingId: 1,
        mapImage: 'none'
      })
    })
    
    await loadFloors()
    alert('✅ Floor updated successfully!')
  } catch (error) {
    console.error('Failed to save floor:', error)
    alert('❌ Failed to save floor: ' + error.message)
  }
}

const addFloor = async () => {
  const floorNumber = parseInt(newFloorNumber.value)
  const floorName = newFloorName.value.trim()
  
  if (!floorNumber || !floorName) {
    alert('Please enter both floor number and name')
    return
  }

  try {
    console.log('Adding new floor...')
    await apiRequest('/floors', {
      method: 'POST',
      body: JSON.stringify({
        number: floorNumber,
        buildingId: 1,
        mapImage: 'none'
      })
    })
    
    await loadFloors()
    
    newFloorNumber.value = ''
    newFloorName.value = ''
    
    alert('✅ Floor added successfully!')
  } catch (error) {
    console.error('Failed to add floor:', error)
    alert('❌ Failed to add floor: ' + error.message)
  }
}

const removeFloor = async (id) => {
  if (!confirm('Are you sure you want to delete this floor? This will also delete all rooms on this floor.')) {
    return
  }
  
  try {
    console.log('Deleting floor...')
    await apiRequest(`/floors/${id}`, {
      method: 'DELETE'
    })
    
    await loadFloors()
    
    alert('✅ Floor deleted successfully!')
  } catch (error) {
    console.error('Failed to delete floor:', error)
    alert('❌ Failed to delete floor: ' + error.message)
  }
}

// Room CRUD operations
const saveRoomChanges = async (room) => {
  try {
    console.log('Saving room changes...')
    room.isEditing = false
    
    await apiRequest(`/rooms/${room.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: room.name,
        type: room.type,
        floorId: room.floor,
        coordinates: room.coordinates || null
      })
    })
    
    await loadRooms()
    alert('✅ Room updated successfully!')
  } catch (error) {
    console.error('Failed to save room:', error)
    room.isEditing = true
    alert('❌ Failed to save room: ' + error.message)
  }
}

const addRoom = async () => {
  if (
    !newRoomName.value.trim() ||
    !newRoomType.value.trim() ||
    !newRoomFloor.value
  ) {
    alert('Please fill in all required room fields (Name, Type, Floor)')
    return
  }

  try {
    console.log('Adding new room...')
    await apiRequest('/rooms', {
      method: 'POST',
      body: JSON.stringify({
        name: newRoomName.value.trim(),
        type: newRoomType.value.trim(),
        floorId: Number(newRoomFloor.value),
        coordinates: null
      })
    })
    
    await loadRooms()
    
    newRoomCode.value = ''
    newRoomName.value = ''
    newRoomType.value = ''
    newRoomFloor.value = null
    
    alert('✅ Room added successfully!')
  } catch (error) {
    console.error('Failed to add room:', error)
    alert('❌ Failed to add room: ' + error.message)
  }
}

const removeRoom = async (id) => {
  if (!confirm('Are you sure you want to delete this room?')) {
    return
  }
  
  try {
    console.log('Deleting room...')
    await apiRequest(`/rooms/${id}`, {
      method: 'DELETE'
    })
    
    await loadRooms()
    
    alert('✅ Room deleted successfully!')
  } catch (error) {
    console.error('Failed to delete room:', error)
    alert('❌ Failed to delete room: ' + error.message)
  }
}

const editRoom = (id) => {
  const room = rooms.value.find((r) => r.id === id)
  if (room) {
    room.isEditing = true
  }
}

const filteredRooms = computed(() => {
  if (!selectedFloor.value) return rooms.value
  return rooms.value.filter((r) => r.floor === Number(selectedFloor.value))
})
</script>

<style scoped>
.admin-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.admin-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #111827;
}

.admin-subtitle {
  font-size: 0.9rem;
  color: #6b7280;
}

.card {
  margin-top: 10px;
  background-color: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 24px 28px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  border-bottom: 1px solid #e5e7eb;
  padding: 6px 4px;
  text-align: left;
}

.inline-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px; /* Increased gap for better spacing between input fields */
  margin-top: 12px;
}

.input-field {
  border: 1px solid #d1d5db;
  padding: 6px 12px;
  border-radius: 10px;
  font-size: 0.85rem;
  width: 150px;
  max-width: 150px; 
  background-color: #f9fafb;
  color: #111827;
}
.input-field:focus {
  outline: none;
  border-color: #facc15;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.35);
}
.cell-actions {
  text-align: right;
  display: flex;
  justify-content: flex-start;
  gap: 10px; /* Increased gap between buttons for more space */
}

.btn-small {
  font-size: 0.8rem;
  padding: 6px 12px;

}


.filter-section {
  display: flex;
  flex-direction: row; 
  gap: 6px; 
  align-items: center;
  margin-bottom: 12px; 
}

.filter-label {
  font-size: 0.85rem;  
  color: #111827; 
  margin-bottom: 0;  
  margin-top: 5px; /* No space above the dropdown */

}

.filter-select {
  padding: 1px 5px;
  border-radius: 20px; 
  border: 1px solid #d1d5db;
  font-size: 0.75rem;
  background-color: #f9fafb;
  color: #111827;
  width: 85px; /* Adjust width as needed */
  margin-top: 5px; /* No space above the dropdown */
}

.filter-select:focus {
  outline: none;
  border-color: #facc15;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.35);
}

.edit-icon, .save-icon, .delete-icon {
  width: 20px;
  height: 20px;
}

.dark .admin-title {
  color: #f9fafb;
}
.dark .admin-subtitle {
  color: #9ca3af;
}
.dark .card {
  background-color: #1f2937;
  border-color: #374151;
}
.dark .section-title {
  color: #f9fafb;
}.dark .input-field {
  background-color: #111827;
  color: #f9fafb;
  border-color: #374151;
}

.dark .input-field::placeholder {
  color: #6b7280;
}
.dark .filter-label {
  color: #f9fafb;
}
.dark .filter-select {
  background-color: #111827;
  color: #f9fafb;
  border-color: #374151;
}

.dark .btn-outline {
  border-color: #6b7280;
  color: #d1d5db;
}

.dark .btn-outline:hover {
  background-color: #374151;
}
</style>
