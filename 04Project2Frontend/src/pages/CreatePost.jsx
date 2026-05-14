import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

const CreatePost = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const formData = new FormData(e.target);

    if (!formData.get("image") || formData.get("image").size === 0) {
      setError("Please select an image.");
      return;
    }
    if (!formData.get("caption").trim()) {
      setError("Please enter a caption.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      await axios.post(`${API}/create-post`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate("/feed");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="create-post-section">
      <h1>Create Post</h1>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp,image/gif"
          required
          onChange={handleImageChange}
        />
        {preview && <img src={preview} alt="Preview" className="image-preview" />}
        <input
          type="text"
          name="caption"
          placeholder="Write a caption..."
          maxLength={300}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Posting..." : "Share Post"}
        </button>
      </form>
    </section>
  );
};

export default CreatePost;