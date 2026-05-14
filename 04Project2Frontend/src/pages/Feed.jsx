import React, { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const token = localStorage.getItem("token");

  // Decode user id from JWT token
  const getCurrentUserId = () => {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.id;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    axios
      .get(`${API}/posts`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setPosts(res.data.posts))
      .catch(() => setError("Failed to load posts. Please try again later."))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      setDeletingId(postId);
      await axios.delete(`${API}/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete post.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <section className="feed-section"><div className="spinner"></div></section>;
  if (error)   return <section className="feed-section"><p className="error-message">{error}</p></section>;
  if (posts.length === 0) return <section className="feed-section"><p className="status-message">No posts yet. Be the first to post!</p></section>;

  const currentUserId = getCurrentUserId();

  return (
    <section className="feed-section">
      {posts.map((post) => (
        <div key={post._id} className="post-card">
          <img src={post.image} alt={post.caption} />
          <p className="post-caption">{post.caption}</p>
          <span className="post-meta">
            <span className="post-left">
              {post.user?.name && <span className="post-author">{post.user.name}</span>}
              <span className="post-date">
                {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </span>
            {post.user?._id?.toString() === currentUserId && (
              <button
                className="delete-btn"
                onClick={() => handleDelete(post._id)}
                disabled={deletingId === post._id}
              >
                {deletingId === post._id ? "Deleting..." : "Delete"}
              </button>
            )}
          </span>
        </div>
      ))}
    </section>
  );
};

export default Feed;