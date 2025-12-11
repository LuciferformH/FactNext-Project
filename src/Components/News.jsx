import React, { useEffect, useState } from 'react'
import Weather from './Weather'
import Calendar from './Calendar'
import './News.css'
import userImg from '../assets/images/uploadFile.png'
import noImg from '../assets/images/no-img.png'
import blogImg1 from '../assets/images/blog1.jpg'
import blogImg2 from '../assets/images/blog2.jpg'
import blogImg3 from '../assets/images/blog3.jpg'
import blogImg4 from '../assets/images/blog4.jpg'
import axios from 'axios'
import NewsModal from './NewsModal'
import Bookmarks from './Bookmarks'
import BlogsModal from './BlogsModal'
import * as bookmarkApi from '../services/bookmarkApi'

const categories = [
  'general',
  'world',
  'business',
  'technology',
  'entertainment',
  'sports',
  'science',
  'health',
  'nation',
]

const News = ({ onShowBlogs, blogs, onEditBlog, onDeleteBlog }) => {
  const [headline, setHeadline] = useState(null)
  const [news, setNews] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('general')
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedArticle, setSeletcedArticle] = useState(null)
  const [bookmarks, setBookmarks] = useState([])
  const [showBookmarksModal, setShowBookmarksModal] = useState(false)
  const [selectedPost, setSelectedPost] = useState(null)
  const [showBlogModal, setShowBlogModal] = useState(false)

  useEffect(() => {
    const fetchNews = async () => {
      let url = `https://gnews.io/api/v4/top-headlines?category=${selectedCategory}&lang=en&apikey=ee999a723915a34fc8c9525336e8a5b6`

      if (searchQuery) {
        url = `https://gnews.io/api/v4/search?q=${searchQuery}&lang=en&apikey=ee999a723915a34fc8c9525336e8a5b6`
      }

      const response = await axios.get(url)
      const fetchedNews = response.data.articles

      fetchedNews.forEach((article) => {
        if (!article.image) {
          article.image = noImg
        }
      })

      setHeadline(fetchedNews[0])
      setNews(fetchedNews.slice(1, 7))

      // Fetch bookmarks from API
      try {
        const savedBookmarks = await bookmarkApi.getBookmarks()
        setBookmarks(savedBookmarks)
      } catch (error) {
        console.error('Failed to fetch bookmarks:', error)
        setBookmarks([])
      }
    }

    fetchNews()
  }, [selectedCategory, searchQuery])

  const handleCategoryClick = (e, category) => {
    e.preventDefault()
    setSelectedCategory(category)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setSearchQuery(searchInput)
    setSearchInput('')
  }

  const handleArticleClick = (article) => {
    setSeletcedArticle(article)
    setShowModal(true)
  }

  const handleBookmarkClick = async (article) => {
    try {
      // Check if article is already bookmarked
      const existingBookmark = bookmarks.find((bookmark) => bookmark.title === article.title)
      
      if (existingBookmark) {
        // Remove bookmark
        await bookmarkApi.deleteBookmark(existingBookmark.id)
      } else {
        // Add bookmark
        await bookmarkApi.addBookmark(article)
      }
      
      // Refresh bookmarks list
      const updatedBookmarks = await bookmarkApi.getBookmarks()
      setBookmarks(updatedBookmarks)
    } catch (error) {
      console.error('Failed to toggle bookmark:', error)
      alert('Failed to update bookmark. Please try again.')
    }
  }

  const handleBlogClick = (blog) => {
    setSelectedPost(blog)
    setShowBlogModal(true)
  }

  const closeBlogModal = () => {
    setShowBlogModal(false)
    setSelectedPost(null)
  }

  return (
    <div className="news">
      <header className="news-header">
        <h1 className="logo">FactNest</h1>
        <div className="search-bar">
          <form onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search News..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit">
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </form>
        </div>
      </header>
      <div className="news-content">
        <div className="navbar">
          <div className="user" onClick={onShowBlogs}>
            <img src={userImg} alt="User Image"/>
            <p>Create Blogs ➕</p>
          </div>
          <nav className="categories">
            <h1 className="nav-heading">Categories</h1>
            <div className="nav-links">
              {categories.map((category) => (
                <a
                  href="#"
                  key={category}
                  className="nav-link"
                  onClick={(e) => handleCategoryClick(e, category)}
                >
                  {category}
                </a>
              ))}
              <a href="#" className="nav-link" onClick={() => setShowBookmarksModal(true)}>
                Bookmarks <i className="fa-solid fa-bookmark"></i>
              </a>
            </div>
          </nav>
        </div>
        <div className="news-section">
          {headline && (
            <div className="headline" onClick={() => handleArticleClick(headline)}>
              <img src={headline.image || noImg} alt={headline.title} />
              <h2 className="headline-title">
                {headline.title}
                <i
                  className={`${
                    bookmarks.some((bookmark) => bookmark.title === headline.title)
                      ? 'fa-solid'
                      : 'fa-regular'
                  } fa-bookmark bookmark`}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleBookmarkClick(headline)
                  }}
                ></i>
              </h2>
            </div>
          )}

          <div className="news-grid">
            {news.map((article, index) => (
              <div
                key={index}
                className="news-grid-item"
                onClick={() => handleArticleClick(article)}
              >
                <img src={article.image || noImg} alt={article.title} />
                <h3>
                  {article.title}
                  <i
                    className={`${
                      bookmarks.some((bookmark) => bookmark.title === article.title)
                        ? 'fa-solid'
                        : 'fa-regular'
                    } fa-bookmark bookmark`}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleBookmarkClick(article)
                    }}
                  ></i>
                </h3>
              </div>
            ))}
          </div>
        </div>
        <NewsModal show={showModal} article={selectedArticle} onClose={() => setShowModal(false)} />
        <Bookmarks
          show={showBookmarksModal}
          bookmarks={bookmarks}
          onClose={() => setShowBookmarksModal(false)}
          onSelectArticle={handleArticleClick}
          onDeleteBookmark={async (article) => {
            try {
              if (article.id) {
                await bookmarkApi.deleteBookmark(article.id)
                const updatedBookmarks = await bookmarkApi.getBookmarks()
                setBookmarks(updatedBookmarks)
              }
            } catch (error) {
              console.error('Failed to delete bookmark:', error)
              alert('Failed to delete bookmark. Please try again.')
            }
          }}
        />
        <div className="my-blogs">
          <h1 className="my-blogs-heading">My Blogs</h1>
          <div className="blog-posts">
            {blogs.map((blog, index) => (
              <div key={blog.id || index} className="blog-post" onClick={() => handleBlogClick(blog)}>
                <img src={blog.image || noImg} alt={blog.title} />
                <h3>{blog.title}</h3>
                <div className="post-buttons">
                  <button className="edit-post" onClick={() => onEditBlog(blog)}>
                    <i className="bx bxs-edit"></i>
                  </button>
                  <button
                    className="delete-post"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteBlog(blog)
                    }}
                  >
                    <i className="bx bxs-x-circle"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
          {selectedPost && showBlogModal && (
            <BlogsModal show={showBlogModal} blog={selectedPost} onClose={closeBlogModal} />
          )}
        </div>
        <div className="weather-calendar">
          <Weather />
          <Calendar />
        </div>
      </div>
      <footer className="news-footer">
        <p>
          <span>FactNest</span>
        </p>
        <p>&copy; All Right Reserved. By FactNest</p>
      </footer>
    </div>
  )
}

export default News
