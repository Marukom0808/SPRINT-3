<template>
<div class="page-wrapper">
  <h1 class="page-title">Feedback / Help / Contact</h1>

    <!-- Card 1: submit (STUDENTS ONLY) -->
    <section v-if="!isAdmin" class="card-wide">
      <h2 class="section-header">Submit Feedback</h2>

      <form class="form-grid" @submit.prevent="submit">
        <div class="form-field">
          <label class="form-label">Subject</label>
          <input
            v-model="subject"
            class="form-input"
            placeholder="Short title for your feedback"
          />
        </div>

        <div class="form-field">
          <label class="form-label">Message</label>
          <textarea
            v-model="message"
            rows="4"
            class="form-input form-textarea"
            placeholder="Describe your suggestion or issue..."
          ></textarea>
        </div>

        <p v-if="error" class="error-text">{{ error }}</p>
        <p v-if="success" class="success-text">{{ success }}</p>

        <button type="submit" class="btn btn-primary submit-btn">
          Submit feedback
        </button>
      </form>
    </section>

    <div v-if="loading" class="loading-text">
      Loading feedback...
    </div>

    <!-- Admin filter: Filter by status (Pending / Reviewed) -->
    <section v-if="isAdmin" class="feedback-filter">
      <label for="status-filter" class="filter-label">Filter by status: </label>
      <select v-model="statusFilter" id="status-filter" class="filter-select">
        <option value="">All</option>
        <option value="Pending">Pending</option>
        <option value="Reviewed">Reviewed</option>
      </select>
    </section>

    <!-- Card 2: list -->
    <section class="card-wide">
      <div class="list-header">
        <h2 class="section-header">Your Previous Submissions</h2>

        <!-- SHOW COUNT OF VISIBLE FEEDBACK ONLY -->
        <span class="badge">{{ visibleFeedback.length }} total</span>
      </div>

      <p v-if="visibleFeedback.length === 0" class="empty-state">
        No feedback available.
      </p>

      <ul v-else class="feedback-list">
        <li v-for="f in visibleFeedback" :key="f.id" class="feedback-item">
          <div class="feedback-main">
            <div class="feedback-top">
              <h3 class="feedback-subject">{{ f.subject }}</h3>
              <span
                class="status-pill"
                :class="{
                  'status-pill--pending': f.status === 'Pending',
                  'status-pill--reviewed': f.status === 'Reviewed'
                }"
              >
                {{ f.status }}
              </span>
            </div>
            <p class="feedback-meta">
              From: <strong>{{ f.from }}</strong>
              · {{ formatDate(f.createdAt) }}
            </p>
            <p class="feedback-message">{{ f.message }}</p>
          </div>

          <!-- ADMIN CAN REVIEW -->
          <div class="feedback-actions">
            <button
              v-if="isAdmin && f.status === 'Pending'"
              type="button"
              class="btn btn-outline btn-small"
              @click="markReviewed(f.id)"
            >
              Mark as reviewed
            </button>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios' // Use axios directly instead of api service

// State
const subject = ref('')
const message = ref('')
const list = ref([])
const error = ref('')
const success = ref('')
const loading = ref(false)
const statusFilter = ref('')

// Get session from localStorage
const session = JSON.parse(localStorage.getItem('session') || 'null')

// Determine if user is admin
const isAdmin = computed(() => {
  if (!session) return false
  const roleId = session.roleId ?? session.role_id
  return roleId === 2 // 2 = admin, 1 = normal user
})

// Get token from localStorage
const getToken = () => {
  return localStorage.getItem('token') || null
}

// API Base URL
const API_BASE_URL = 'http://localhost:5000'

// Load feedback from API
const loadFeedback = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const token = getToken()
    
    if (!token) {
      error.value = 'Please login to view feedback'
      return
    }

    // Use appropriate endpoint based on user role
    const endpoint = isAdmin.value ? `${API_BASE_URL}/api/feedback/all` : `${API_BASE_URL}/api/feedback/my-feedback`
    
    console.log('Loading feedback from:', endpoint)
    
    const response = await axios.get(endpoint, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    // Map the API response to match your component's expected format
    list.value = response.data.map(feedback => ({
      id: feedback.id || feedback.feedbackId,
      subject: feedback.subject,
      message: feedback.message,
      status: feedback.status || 'Pending',
      from: feedback.from || feedback.username || 'User',
      createdAt: feedback.dateSubmitted || feedback.createdAt || new Date().toISOString()
    }))
    
    console.log('✅ Feedback loaded:', list.value.length, 'items')
    
  } catch (err) {
    console.error('❌ Failed to load feedback:', err)
    
    if (err.response?.status === 401) {
      error.value = 'Session expired. Please login again.'
    } else if (err.response?.status === 403) {
      error.value = 'Access denied. Admin privileges required.'
    } else if (err.response?.data?.error) {
      error.value = err.response.data.error
    } else if (err.message.includes('Network Error')) {
      error.value = 'Cannot connect to server. Please check if backend is running.'
    } else {
      error.value = 'Failed to load feedback. Please try again.'
    }
    
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadFeedback()
})

// Filtered feedback
const visibleFeedback = computed(() => {
  let feedback = [...list.value]
  
  // Sort feedback by createdAt (latest first)
  feedback = feedback.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  // If an admin selects a filter, apply it to the feedback list
  if (statusFilter.value) {
    feedback = feedback.filter(f => f.status === statusFilter.value)
  }

  return feedback
})

/* Submit feedback to API */
const submit = async () => {
  error.value = ''
  success.value = ''

  if (!subject.value.trim() || !message.value.trim()) {
    error.value = 'Please provide both subject and message.'
    return
  }

  try {
    const token = getToken()
    
    if (!token) {
      error.value = 'Please login to submit feedback'
      return
    }

    // Check if user is admin (admins shouldn't submit feedback)
    if (isAdmin.value) {
      error.value = 'Admins cannot submit feedback. Please use your student account.'
      return
    }

    const response = await axios.post(`${API_BASE_URL}/api/feedback/submit`, {
      subject: subject.value.trim(),
      message: message.value.trim()
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.data.success) {
      // Clear form
      subject.value = ''
      message.value = ''
      success.value = 'Thank you! Your feedback has been submitted.'
      
      // Reload feedback list
      await loadFeedback()
      
      setTimeout(() => (success.value = ''), 2000)
    }
  } catch (err) {
    console.error('Submit error:', err)
    
    if (err.response?.status === 401) {
      error.value = 'Session expired. Please login again.'
    } else if (err.response?.status === 403) {
      error.value = err.response.data.error || 'Admins cannot submit feedback.'
    } else if (err.response?.data?.error) {
      error.value = err.response.data.error
    } else {
      error.value = 'Failed to submit feedback. Please try again.'
    }
  }
}

/* Mark as reviewed (ADMIN ONLY) */
const markReviewed = async (id) => {
  try {
    const token = getToken()
    
    if (!token) {
      error.value = 'Please login to perform this action'
      return
    }

    const response = await axios.put(`${API_BASE_URL}/api/feedback/${id}/status`, {
      status: 'Reviewed'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.data.success) {
      // Update local list
      const idx = list.value.findIndex((f) => f.id === id)
      if (idx !== -1) {
        list.value[idx].status = 'Reviewed'
        success.value = 'Feedback marked as reviewed'
        setTimeout(() => (success.value = ''), 2000)
      }
    }
  } catch (err) {
    console.error('Mark reviewed error:', err)
    
    if (err.response?.status === 401) {
      error.value = 'Session expired. Please login again.'
    } else if (err.response?.status === 403) {
      error.value = 'Admin privileges required'
    } else if (err.response?.data?.error) {
      error.value = err.response.data.error
    } else {
      error.value = 'Failed to update feedback status'
    }
  }
}

// Format date
const formatDate = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleString()
}
</script>

<style scoped>
.page-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 700px;      /* target width similar to Home.vue content */
  max-width: 100%;    /* don't overflow small screens */
  margin: 0 auto;     /* center on the page */
  padding: 12px 24px; /* same feel as Home layout */
}

.page-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #111827;
}

.dark .page-title {
  color: #f9fafb;
}

.card-wide {
  background-color: #ffffff;
  border-radius: 18px;
  padding: 18px 20px;
  border: 1px solid #e5e7eb;
  width: 100%;
}

.dark .card-wide {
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

/* FORM */
.form-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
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

.form-input::placeholder {
  color: #9ca3af;
}

.form-input:focus {
  outline: none;
  border-color: #facc15;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.35);
}

.dark .form-input {
  background-color: #020617;
  border-color: #4b5563;
  color: #f9fafb;
}

.form-textarea {
  resize: vertical;
  min-height: 96px;
}

.error-text {
  font-size: 0.85rem;
  color: #ef4444;
}

.success-text {
  font-size: 0.85rem;
  color: #16a34a;
}

/* FEEDBACK LIST */
.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.badge {
  font-size: 0.8rem;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: #fef3c7;
  color: #92400e;
}

.dark .badge {
  background-color: #fbbf24;
  color: #111827;
}

.feedback-list {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
}

.feedback-item {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid #e5e7eb;
}

.dark .feedback-item {
  border-color: #4b5563;
}

.feedback-item:last-child {
  border-bottom: none;
}

.feedback-main {
  flex: 1;
}

.feedback-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.feedback-subject {
  font-size: 0.95rem;
  font-weight: 600;
  color: #111827;
}

.dark .feedback-subject {
  color: #f9fafb;
}

.feedback-meta {
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 2px;
}

.dark .feedback-meta {
  color: #9ca3af;
}

.feedback-message {
  font-size: 0.85rem;
  color: #4b5563;
  margin-top: 4px;
}

.dark .feedback-message {
  color: #d1d5db;
}

.status-pill {
  font-size: 0.7rem;
  border-radius: 999px;
  padding: 2px 8px;
}

.status-pill--pending {
  background-color: #fee2e2;
  color: #b91c1c;
}

.status-pill--reviewed {
  background-color: #dcfce7;
  color: #166534;
}

.dark .status-pill--pending {
  background-color: #f87171;
  color: #f9fafb;
}

.dark .status-pill--reviewed {
  background-color: #4ade80;
  color: #111827;
}

.btn-small {
  font-size: 0.8rem;
  padding: 4px 10px;
}

.filter-select {
  padding: 1px 3px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 0.75rem;  /* Smaller text size */
  background-color: #f9fafb;
  color: #111827;
}

.filter-select:focus {
  outline: none;
  border-color: #facc15;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.35);
}

.dark .filter-select {
  background-color: #020617;
  border-color: #4b5563;
  color: #f9fafb;
}

.dark .feedback-actions button {
  background-color: #1f2937;
  border-color: #4b5563;
  color: #f9fafb;
}

.dark .feedback-actions button:hover {
  background-color: #4b5563;
  color: #111827;
}

.filter-label {
  font-size: 0.75rem;  /* Smaller text size */
  color: #111827;
  margin-bottom: 8px;  /* Space below the label */
}

.dark .filter-label {
  color: #f9fafb;
}

.loading-text {
  font-size: 0.85rem;
  color: #6b7280;
  text-align: center;
  padding: 10px;
}
</style>