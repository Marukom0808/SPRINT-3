<!-- src/components/RoomCard.vue -->
<template>
    <div class="room-card">
        <h3>{{ room.roomName || room.name }}</h3>
        <p>{{ room.description }}</p>
        <p>Floor: {{ room.floorNumber || room.floor_number }}</p>
        <p>Type: {{ room.roomType || room.room_type }}</p>
        <p>Capacity: {{ room.capacity }}</p>
        
        <!-- Favorite button with star icon -->
        <button 
            @click="toggleFavorite"
            :disabled="isLoading"
            :class="[
                'favorite-btn',
                isFavorite ? 'favorited' : 'not-favorited',
                isLoading ? 'loading' : ''
            ]"
            :title="isFavorite ? 'Remove from favorites' : 'Add to favorites'"
        >
            <span v-if="isLoading" class="loading-spinner"></span>
            <span v-else class="star-icon">★</span>
            <span class="btn-text">
                {{ isFavorite ? 'Favorited' : 'Add to Favorites' }}
            </span>
        </button>
    </div>
</template>

<script>
import axios from 'axios';

export default {
    props: {
        room: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            isLoading: false,
            isFavorite: false,
            user: null
        };
    },
    computed: {
        userId() {
            // Get user ID from localStorage
            const userData = localStorage.getItem('user');
            if (userData) {
                try {
                    const user = JSON.parse(userData);
                    return user.id || user.userId || user._id;
                } catch (e) {
                    return null;
                }
            }
            return null;
        }
    },
    mounted() {
        this.loadUserFromStorage();
        this.checkIfFavorite();
    },
    methods: {
        loadUserFromStorage() {
            const userData = localStorage.getItem('user');
            if (userData) {
                try {
                    this.user = JSON.parse(userData);
                } catch (e) {
                    console.error('Error parsing user data:', e);
                }
            }
        },
        
        getAuthToken() {
            return localStorage.getItem('token') || localStorage.getItem('authToken');
        },
        
        async checkIfFavorite() {
            const token = this.getAuthToken();
            if (!token || !this.userId) {
                this.isFavorite = false;
                return;
            }
            
            try {
                const response = await axios.get(
                    `http://localhost:5000/api/favorites/check/${this.room.roomId || this.room.id}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );
                
                this.isFavorite = response.data.isFavorited;
            } catch (error) {
                console.error('Error checking favorite status:', error);
                this.isFavorite = false;
            }
        },
        
        async toggleFavorite() {
            const token = this.getAuthToken();
            const roomId = this.room.roomId || this.room.id;
            
            if (!token) {
                alert('Please login to add favorites');
                return;
            }
            
            if (!this.userId) {
                alert('User information not found. Please login again.');
                return;
            }
            
            this.isLoading = true;
            
            try {
                if (this.isFavorite) {
                    // Remove from favorites
                    await axios.delete(
                        `http://localhost:5000/api/favorites/${roomId}`,
                        {
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        }
                    );
                    this.isFavorite = false;
                    this.$emit('favorite-removed', { roomId, isFavorited: false });
                } else {
                    // Add to favorites
                    await axios.post(
                        `http://localhost:5000/api/favorites/${roomId}`,
                        {},
                        {
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        }
                    );
                    this.isFavorite = true;
                    this.$emit('favorite-added', { roomId, isFavorited: true });
                }
                
                // Emit event for parent component
                this.$emit('favorite-toggled', {
                    roomId: roomId,
                    isFavorited: this.isFavorite
                });
                
            } catch (error) {
                console.error('Error toggling favorite:', error);
                
                if (error.response?.status === 401) {
                    alert('Session expired. Please login again.');
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                } else if (error.response?.data?.error) {
                    alert(error.response.data.error);
                } else {
                    alert('Failed to update favorites. Please try again.');
                }
                
                // Revert the UI state
                this.isFavorite = !this.isFavorite;
            } finally {
                this.isLoading = false;
            }
        }
    },
    watch: {
        'room.roomId': {
            handler() {
                this.checkIfFavorite();
            },
            immediate: false
        }
    }
};
</script>

<style scoped>
.room-card {
    border: 1px solid #e5e7eb;
    padding: 16px;
    margin: 12px;
    border-radius: 8px;
    background-color: white;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: box-shadow 0.2s ease;
    position: relative;
}

.room-card:hover {
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.room-card h3 {
    margin-top: 0;
    margin-bottom: 8px;
    font-size: 1.25rem;
    font-weight: 600;
    color: #111827;
}

.room-card p {
    margin: 4px 0;
    color: #6b7280;
    font-size: 0.875rem;
}

.room-card p:first-of-type {
    color: #374151;
    margin-bottom: 12px;
}

.favorite-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin-top: 12px;
    padding: 8px 16px;
    border: none;
    border-radius: 6px;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    width: 100%;
}

.favorite-btn.not-favorited {
    background-color: #f3f4f6;
    color: #6b7280;
    border: 1px solid #d1d5db;
}

.favorite-btn.not-favorited:hover:not(:disabled) {
    background-color: #e5e7eb;
    border-color: #9ca3af;
}

.favorite-btn.favorited {
    background-color: #fef3c7;
    color: #d97706;
    border: 1px solid #fbbf24;
}

.favorite-btn.favorited:hover:not(:disabled) {
    background-color: #fde68a;
    border-color: #f59e0b;
}

.favorite-btn.loading {
    opacity: 0.7;
    cursor: not-allowed;
}

.favorite-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.loading-spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(0, 0, 0, 0.1);
    border-left-color: #000;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

.star-icon {
    font-size: 1rem;
}

.btn-text {
    margin-left: 4px;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

/* Responsive design */
@media (min-width: 768px) {
    .room-card {
        padding: 20px;
        margin: 16px;
    }
    
    .favorite-btn {
        width: auto;
        padding: 8px 20px;
    }
}
</style>