import React, { useEffect, useState } from 'react'
import News from './Components/News'
import Blogs from './Components/Blogs'
import * as blogApi from './services/blogApi'

const App = () => {
  const [showNews, setShowNews] = useState(true)
  const [showBlogs, setShowBlogs] = useState(false)
  const [blogs, setBlogs] = useState([])
  const [selectedPost, setSelectedPost] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true)
        const fetchedBlogs = await blogApi.getBlogs()
        setBlogs(fetchedBlogs)
      } catch (error) {
        console.error('Failed to fetch blogs:', error)
        setBlogs([])
      } finally {
        setLoading(false)
      }
    }
    fetchBlogs()
  }, [])

  const handleCreateBlog = async (newBlog, isEdit) => {
    try {
      if (isEdit && selectedPost?.id) {
        // Update existing blog
        const updatedBlog = await blogApi.updateBlog(selectedPost.id, newBlog)
        setBlogs((prevBlogs) =>
          prevBlogs.map((blog) => (blog.id === selectedPost.id ? updatedBlog : blog))
        )
      } else {
        // Create new blog
        const createdBlog = await blogApi.createBlog(newBlog)
        setBlogs((prevBlogs) => [...prevBlogs, createdBlog])
      }
      setIsEditing(false)
      setSelectedPost(null)
    } catch (error) {
      console.error('Failed to save blog:', error)
      alert('Failed to save blog. Please try again.')
    }
  }

  const handleEditBlog = (blog) => {
    setSelectedPost(blog)
    setIsEditing(true)
    setShowNews(false)
    setShowBlogs(true)
  }

  const handleDeleteBlog = async (blogToDelete) => {
    if (!blogToDelete.id) {
      console.error('Blog ID is missing')
      return
    }
    try {
      await blogApi.deleteBlog(blogToDelete.id)
      setBlogs((prevBlogs) => prevBlogs.filter((blog) => blog.id !== blogToDelete.id))
    } catch (error) {
      console.error('Failed to delete blog:', error)
      alert('Failed to delete blog. Please try again.')
    }
  }

  const handleShowBlogs = () => {
    setShowNews(false)
    setShowBlogs(true)
  }

  const handleBackToNews = () => {
    setShowNews(true)
    setShowBlogs(false)
    setIsEditing(false)
    setSelectedPost(null)
  }

  return (
    <div className="container">
      <div className="news-blogs-app">
        {showNews && (
          <News
            onShowBlogs={handleShowBlogs}
            blogs={blogs}
            onEditBlog={handleEditBlog}
            onDeleteBlog={handleDeleteBlog}
          />
        )}
        {showBlogs && (
          <Blogs
            onBack={handleBackToNews}
            onCreateBlog={handleCreateBlog}
            editPost={selectedPost}
            isEditing={isEditing}
          />
        )}
      </div>
    </div>
  )
}

export default App





