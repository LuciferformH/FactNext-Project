import axios from 'axios'

const API_URL = 'http://localhost:3001'

// Get all bookmarks
export const getBookmarks = async () => {
  try {
    const response = await axios.get(`${API_URL}/bookmarks`)
    return response.data
  } catch (error) {
    console.error('Error fetching bookmarks:', error)
    throw error
  }
}

// Add a bookmark
export const addBookmark = async (article) => {
  try {
    const response = await axios.post(`${API_URL}/bookmarks`, article)
    return response.data
  } catch (error) {
    console.error('Error adding bookmark:', error)
    throw error
  }
}

// Delete a bookmark
export const deleteBookmark = async (id) => {
  try {
    await axios.delete(`${API_URL}/bookmarks/${id}`)
  } catch (error) {
    console.error('Error deleting bookmark:', error)
    throw error
  }
}

// Check if an article is bookmarked
export const isBookmarked = async (articleTitle) => {
  try {
    const bookmarks = await getBookmarks()
    return bookmarks.some((bookmark) => bookmark.title === articleTitle)
  } catch (error) {
    console.error('Error checking bookmark:', error)
    return false
  }
}

