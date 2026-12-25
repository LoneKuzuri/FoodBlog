import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import client from './contentful';
import './Blog.css';

const getImageUrl = (blog) => {
  const url = blog?.fields?.image?.fields?.file?.url;
  return url ? (url.startsWith('http') ? url : `https:${url}`) : null;
};

const Blog = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    let active = true;
    client.getEntries({ content_type: 'blogPost', order: '-sys.createdAt', limit: 60 })
      .then((response) => active && setBlogs(response.items || []))
      .catch((err) => {
        console.error('Error fetching blogs:', err);
        active && setError('We could not load the recipes right now.');
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return blogs
      .filter((blog) => [blog.fields.title, blog.fields.description]
        .join(' ')
        .toLowerCase()
        .includes(term))
      .sort((a, b) => {
        const aTime = new Date(a.sys.createdAt).getTime();
        const bTime = new Date(b.sys.createdAt).getTime();
        return sort === 'newest' ? bTime - aTime : aTime - bTime;
      });
  }, [blogs, search, sort]);

  return (
    <div className="recipe-page">
      <header className="recipe-header">
        <Link className="brand" to="/" aria-label="Sunday Table home">
          <span className="brand-mark">ST</span>
          <span>Sunday Table</span>
        </Link>
        <Link className="back-link" to="/">← Home</Link>
      </header>

      <main>
        <section className="recipe-intro">
          <p className="eyebrow">The recipe collection</p>
          <h1>What shall we cook?</h1>
          <p>Fresh ideas, reliable classics, and the dishes worth repeating.</p>
        </section>

        <div className="recipe-tools">
          <label htmlFor="recipe-filter">Search the collection</label>
          <input id="recipe-filter" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Recipe or ingredient" />
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort recipes">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {loading ? (
          <div className="recipe-grid" aria-label="Loading recipes">
            {[0, 1, 2, 4, 5, 6].map((item) => <div className="recipe-skeleton" key={item} />)}
          </div>
        ) : error ? (
          <div className="recipe-state"><h2>Kitchen pause</h2><p>{error}</p><button onClick={() => window.location.reload()}>Try again</button></div>
        ) : filtered.length ? (
          <div className="recipe-grid">
            {filtered.map((blog) => {
              const image = getImageUrl(blog);
              const date = new Date(blog.sys.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
              return (
                <Link className="recipe-card" to={`/blog/${blog.sys.id}`} key={blog.sys.id}>
                  <div className="recipe-image">
                    {image ? <img src={image} alt="" loading="lazy" /> : <span>Sunday Table</span>}
                  </div>
                  <div className="recipe-card-copy">
                    <span>{date}</span>
                    <h2>{blog.fields.title}</h2>
                    {blog.fields.description && <p>{blog.fields.description}</p>}
                    <strong>Read recipe →</strong>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="recipe-state">
            <h2>No recipes found</h2>
            <p>Try a different search.</p>
            <button onClick={() => setSearch('')}>Clear search</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Blog;
