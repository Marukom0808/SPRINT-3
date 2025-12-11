<template>
<div class="profile-wrapper page-container">
  <!-- Add debug info section -->
  <div class="debug-section" v-if="debugInfo">
    <small>Debug: {{ debugInfo }}</small>
  </div>

  <h1 class="profile-title">Profile / Account Settings</h1>
  <p class="profile-subtitle">
    Update your basic information and manage your session.
  </p>

  <section class="profile-card">
    <h2 class="section-header">My Account</h2>

    <div class="form-grid">
      <div class="form-field">
        <label class="form-label">Username</label>
        <input
          v-model="formUsername"
          class="form-input"
          type="text"
        />
      </div>

      <div class="form-field">
        <label class="form-label">Email</label>
        <input
          v-model="formEmail"
          class="form-input"
          type="email"
        />
      </div>

      <div class="form-field">
        <label class="form-label">Role</label>
        <input
          :value="getRoleName(user?.roleId)"
          class="form-input"
          type="text"
          readonly
        />
      </div>
    </div>

    <button
      type="button"
      class="btn btn-primary save-btn"
      @click="saveProfile"
      :disabled="isSaving"
    >
      {{ isSaving ? 'Saving...' : 'Save changes' }}
    </button>

    <p v-if="message" class="msg-success">{{ message }}</p>
    <p v-if="errorMessage" class="msg-error">{{ errorMessage }}</p>
  </section>

  <section class="profile-card">
    <h2 class="section-header">Session</h2>
    <p class="section-text">
      When you logout, your current session will be cleared from this browser.
    </p>
    <button
      type="button"
      class="btn btn-outline"
      @click="logout"
    >
      Logout
    </button>
  </section>
</div>
</template>


<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const user = ref(null)
const formUsername = ref('')
const formEmail = ref('')
const message = ref('')
const errorMessage = ref('')
const isSaving = ref(false)
const debugInfo = ref('') // Add debug info

// Helper to get role name from roleId
const getRoleName = (roleId) => {
  switch(roleId) {
    case 1: return 'Student'
    case 2: return 'Admin'
    default: return 'Guest'
  }
}

// In Profile.vue loadUser() function
const loadUser = () => {
  try {
    const session = JSON.parse(localStorage.getItem('session') || 'null')
    console.log('📱 FRONTEND: Loaded session:', session)
    debugInfo.value = `Session loaded: ${session ? 'Yes' : 'No'}`
    
    user.value = session
    formUsername.value = session?.username || ''
    formEmail.value = session?.email || ''
    
    // Check ALL possible token storage locations
    const token = localStorage.getItem('token') || 
                   localStorage.getItem('auth_token') || 
                   localStorage.getItem('jwt_token') ||
                   localStorage.getItem('access_token');
    
    console.log('📱 FRONTEND: Token from localStorage:', token)
    console.log('📱 FRONTEND: All localStorage keys:', Object.keys(localStorage))
    
    if (!token) {
      console.error('❌ No token found in localStorage!')
      debugInfo.value += ' | ❌ No token found!'
      // Try to get token from session storage too
      const sessionToken = sessionStorage.getItem('token');
      console.log('📱 FRONTEND: Token from sessionStorage:', sessionToken)
    } else {
      debugInfo.value += ` | Token: Yes (${token.substring(0, 20)}...)`
      
      // Decode and log token info
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('🔍 Token payload:', payload);
        console.log('👤 User ID in token:', payload.userId);
      } catch (e) {
        console.error('Error decoding token:', e);
      }
    }
  } catch (error) {
    console.error('📱 FRONTEND: Error loading user session:', error)
    errorMessage.value = 'Error loading user data'
  }
}

onMounted(() => {
  console.log('📱 FRONTEND: Profile component mounted')
  loadUser()
})

const saveProfile = async () => {
  console.log('📱 FRONTEND: Save profile clicked')
  debugInfo.value = 'Starting save...'
  
  if (!user.value) {
    errorMessage.value = 'No user session found. Please log in again.'
    debugInfo.value = 'No user session'
    setTimeout(() => (errorMessage.value = ''), 3000)
    return
  }

  // Clear previous messages
  message.value = ''
  errorMessage.value = ''
  isSaving.value = true

  // Basic validation
  if (!formUsername.value.trim()) {
    errorMessage.value = 'Username is required'
    isSaving.value = false
    return
  }

  if (!formEmail.value.trim()) {
    errorMessage.value = 'Email is required'
    isSaving.value = false
    return
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(formEmail.value.trim())) {
    errorMessage.value = 'Please enter a valid email address'
    isSaving.value = false
    return
  }

  try {
    console.log('📱 FRONTEND: Making API request...')
    debugInfo.value = 'Sending request to backend...'
    
    // Get token from localStorage
    const token = localStorage.getItem('token')
    console.log('📱 FRONTEND: Using token:', token)
    
    if (!token) {
      throw new Error('No authentication token found')
    }
    
    const response = await axios.put(
      'http://localhost:5000/api/user/update', // Use full URL for debugging
      {
        username: formUsername.value.trim(),
        email: formEmail.value.trim()
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    console.log('📱 FRONTEND: API Response:', response.data)
    debugInfo.value = `Success! Response: ${JSON.stringify(response.data)}`

    // On success, update the local session
    const updatedSession = {
      ...user.value,
      username: formUsername.value.trim(),
      email: formEmail.value.trim()
    };

    localStorage.setItem('session', JSON.stringify(updatedSession));
    user.value = updatedSession;

    message.value = 'Profile updated successfully!';
    setTimeout(() => (message.value = ''), 2000);
  } catch (error) {
    console.error('📱 FRONTEND: Full error:', error)
    
    let errorDetails = '';
    
    if (error.response) {
      console.error('📱 FRONTEND: Response status:', error.response.status)
      console.error('📱 FRONTEND: Response data:', error.response.data)
      
      errorDetails = `Status: ${error.response.status} - Data: ${JSON.stringify(error.response.data)}`;
      
      if (error.response.status === 401) {
        errorMessage.value = 'Session expired. Please log in again.'
        setTimeout(() => { logout() }, 2000)
      } else if (error.response.status === 400) {
        errorMessage.value = error.response.data.error || 'Bad request'
      } else if (error.response.status === 404) {
        errorMessage.value = 'API endpoint not found (404). Check backend.'
      } else {
        errorMessage.value = `Server error: ${error.response.status}`
      }
    } else if (error.request) {
      console.error('📱 FRONTEND: No response received:', error.request)
      errorDetails = 'No response from server';
      errorMessage.value = 'Cannot connect to server. Is backend running on port 5000?'
    } else {
      console.error('📱 FRONTEND: Request setup error:', error.message)
      errorDetails = `Setup error: ${error.message}`;
      errorMessage.value = 'Error: ' + error.message
    }
    
    debugInfo.value = `Error: ${errorDetails}`;
    setTimeout(() => (errorMessage.value = ''), 5000)
  } finally {
    isSaving.value = false
  }
};

const logout = () => {
  localStorage.removeItem('session')
  localStorage.removeItem('token')
  router.push('/login')
}
</script>


<style scoped>
/* Add debug section style */
.debug-section {
  background: #f3f4f6;
  padding: 8px;
  border-radius: 6px;
  margin-bottom: 10px;
  font-family: monospace;
  font-size: 12px;
  color: #6b7280;
}

.dark .debug-section {
  background: #1f2937;
  color: #9ca3af;
}
</style>

<style scoped>
/* Keep all existing styles... */
.msg-error {
  margin-top: 6px;
  font-size: 0.85rem;
  color: #dc2626;
  white-space: pre-line;
}

.dark .msg-error {
  color: #f87171;
}

.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.profile-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.page-container {
  width: 700px;
  max-width: 100%;
  margin: 0 auto;
  padding: 12px 24px;
}

.profile-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #111827;
}

.profile-subtitle {
  font-size: 0.9rem;
  color: #6b7280;
}

.dark .profile-title {
  color: #f9fafb;
}

.dark .profile-subtitle {
  color: #9ca3af;
}

.profile-card {
  margin-top: 8px;
  background-color: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 14px 16px 16px;
}

.dark .profile-card {
  background-color: #020617;
  border-color: #1f2937;
}

.section-header {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 10px;
  color: #111827;
}

.dark .section-header {
  color: #f9fafb;
}

.section-text {
  font-size: 0.9rem;
  color: #4b5563;
  margin-bottom: 8px;
}

.dark .section-text {
  color: #d1d5db;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
  margin-bottom: 10px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-label {
  font-size: 0.85rem;
  color: #374151;
}

.dark .form-label {
  color: #e5e7eb;
}

.form-input {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 0.9rem;
  background-color: #f9fafb;
  color: #111827;
}

.form-input:focus {
  outline: none;
  border-color: #facc15;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.4);
}

.dark .form-input {
  background-color: #020617;
  border-color: #4b5563;
  color: #f9fafb;
}

.save-btn {
  margin-top: 4px;
}

.msg-success {
  margin-top: 6px;
  font-size: 0.85rem;
  color: #16a34a;
}

.dark .msg-success {
  color: #86efac;
}
</style>