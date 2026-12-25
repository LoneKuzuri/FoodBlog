import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import client from './blogpage/contentful';
import './App.css';

const categories = ['All', 'Breakfast', 'Dinner', 'Desserts', 'Vegetarian'];

const imageUrl = (entry) =>
  entry?.fields?.image?.fields?.file?.url
    ? (entry.fields.image.fields.file.url.startsWith('http')
        ? entry.fields.image.fields.file.url
        : `https:${entry.fields.image.fields.file.url}`)
    : null;

function App() {
  const [posts, setPosts] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    client.getEntries({ content_type: 'blogPost', order: '-sys.createdAt', limit: 12 })
      .then((response) => active && setPosts(response.items || []))
      .catch((error) => console.error('Unable to load featured posts:', error))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filteredPosts = useMemo(() => {
    const term = query.trim().toLowerCase();
    return posts.filter((post) => {
      const searchable = [post.fields.title, post.fields.description, ...(post.fields.categories || [])]
        .join(' ')
        .toLowerCase();
      return (!term || searchable.includes(term))
        && (category === 'All' || searchable.includes(category.toLowerCase()));
    });
  }, [posts, query, category]);

  return (
    <div className="home" id="top">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Sunday Table home">
          <span className="brand-mark">ST</span>
          <span>Sunday Table</span>
        </Link>
        <nav aria-label="Primary navigation">
          <Link to="/blog">Recipes</Link>
          <a href="#journal">Journal</a>
          <a href="#about">About</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Everyday recipes for good company</p>
            <h1>Cook something<br /><em>wonderful.</em></h1>
            <p className="hero-lede">Simple, feel-good food for busy weeknights, slow Sundays, and all the tables in between.</p>
            <Link className="button button-dark" to="/blog">Explore recipes <span aria-hidden="true">→</span></Link>
          </div>
          <div className="hero-image" role="img" aria-label="Seasonal dishes served on a table">
            {posts[0] && imageUrl(posts[0])
              ? <img src={imageUrl(posts[0])} alt="" />
              : <div className="hero-placeholder">Seasonal favorites</div>}
            <div className="hero-note">
              <span>Today’s favorite</span>
              <strong>{posts[0]?.fields?.title || 'A fresh table awaits'}</strong>
            </div>
          </div>
        </section>

        <section className="discover" id="journal">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Find your next favorite</p>
              <h2>From the kitchen</h2>
            </div>
            <div className="search">
              <label htmlFor="recipe-search">Search</label>
              <input id="recipe-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “pasta”" />
            </div>
          </div>

          <div className="category-list" aria-label="Recipe categories">
            {categories.map((item) => (
              <button className={category === item ? 'active' : ''} onClick={() => setCategory(item)} key={item}>{item}</button>
            ))}
          </div>

          {loading ? (
            <div className="post-grid">{[0, 1, 2].map((item) => <div className="post-skeleton" key={item} />)}</div>
          ) : filteredPosts.length ? (
            <div className="post-grid">
              {filteredPosts.slice(0, 6).map((post, index) => (
                <Link className={`post-card ${index === 0 ? 'post-card-featured' : ''}`} to={`/blog/${post.sys.id}`} key={post.sys.id}>
                  <div className="post-image">
                    {imageUrl(post) ? <img src={imageUrl(post)} alt="" loading="lazy" /> : <span>Sunday Table</span>}
                  </div>
                  <div className="post-copy">
                    <span className="post-kicker">{post.fields.category || 'From the kitchen'}</span>
                    <h3>{post.fields.title}</h3>
                    {post.fields.description && <p>{post.fields.description}</p>}
                    <span className="text-link">View recipe →</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <h3>No dishes found</h3>
              <p>Try another search or category.</p>
              <button onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</button>
            </div>
          )}
        </section>

        <section className="about" id="about">
          <div className="about-heading">
            <p className="eyebrow">Our story</p>
            <h2>A little table with room for everyone.</h2>
          </div>
          <div className="about-copy">
            <p className="about-lead">
              Sunday Table started with a simple belief: memorable meals do not have to be complicated.
            </p>
            <p>
              We share approachable recipes, practical kitchen ideas, and seasonal dishes made for real schedules
              and real appetites. Whether you are cooking for a quiet night in or gathering a full house,
              our goal is to help you feel at home in the kitchen.
            </p>
            <p>
              Every recipe is created to be clear, comforting, and worth returning to—because the best food is
              not just something to eat. It is a reason to slow down and share a moment.
            </p>
            <div className="about-values" aria-label="Our values">
              <div>
                <strong>Simple</strong>
                <span>Clear steps and everyday ingredients</span>
              </div>
              <div>
                <strong>Seasonal</strong>
                <span>Good food that follows the year</span>
              </div>
              <div>
                <strong>Welcoming</strong>
                <span>Recipes for cooks at every level</span>
              </div>
            </div>
          </div>
        </section>

        <section className="newsletter">
          <div>
            <p className="eyebrow">Notes from our kitchen</p>
            <h2>Good food, delivered occasionally.</h2>
          </div>
          <form onSubmit={(event) => event.preventDefault()}>
            <label className="sr-only" htmlFor="email">Email address</label>
            <input id="email" type="email" placeholder="Email address" />
            <button type="submit">Join the table</button>
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="brand" to="/"><span className="brand-mark">ST</span><span>Sunday Table</span></Link>
            <p>Approachable recipes and kitchen notes for everyday gathering.</p>
          </div>
          <div className="footer-links">
            <div>
              <h3>Explore</h3>
              <Link to="/blog">All recipes</Link>
              <a href="#journal">From the kitchen</a>
              <a href="#about">Our story</a>
            </div>
            <div>
              <h3>Sunday Table</h3>
              <a href="#about">About</a>
              <a href="#email">Newsletter</a>
              <Link to="/blog">Recipe index</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Sunday Table</p>
          <p>Recipes for real life.</p>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}

export default App;
