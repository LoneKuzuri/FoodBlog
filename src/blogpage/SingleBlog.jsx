import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { BLOCKS } from '@contentful/rich-text-types';
import client from './contentful';
import './SingleBlog.css';

const imageUrl = (blog) => {
  const url = blog?.fields?.image?.fields?.file?.url;
  return url ? (url.startsWith('http') ? url : `https:${url}`) : null;
};

const SingleBlog = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    client.getEntry(id)
      .then((entry) => active && setBlog(entry))
      .catch((err) => {
        console.error('Error fetching single blog:', err);
        active && setError('This recipe could not be loaded.');
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return <div className="article-state">Loading recipe…</div>;
  }

  if (error || !blog) {
    return (
      <div className="article-state">
        <h1>{error ? 'Kitchen pause' : 'Recipe not found'}</h1>
        <p>{error || 'This post may have been removed.'}</p>
        <Link to="/blog">Back to recipes</Link>
      </div>
    );
  }

  const image = imageUrl(blog);
  const content = typeof blog.fields.content === 'string'
    ? blog.fields.content
    : blog.fields.content;

  const options = {
    renderNode: {
      [BLOCKS.EMBEDDED_ASSET]: (node) => {
        const assetUrl = node.data.target.fields.file.url;
        const url = assetUrl.startsWith('http') ? assetUrl : `https:${assetUrl}`;
        return <img src={url} alt={node.data.target.fields.title || ''} />;
      }
    }
  };

  return (
    <article className="article-page">
      <header className="article-header">
        <Link className="brand" to="/" aria-label="Sunday Table home">
          <span className="brand-mark">ST</span>
          <span>Sunday Table</span>
        </Link>
        <Link className="back-link" to="/blog">← All recipes</Link>
      </header>

      <div className="article-title">
        <p className="eyebrow">{blog.fields.category || 'From the kitchen'}</p>
        <h1>{blog.fields.title}</h1>
        {blog.fields.description && <p className="article-deck">{blog.fields.description}</p>}
        <div className="article-meta">
          <span>{blog.fields.author || 'Sunday Table'}</span>
          <span>{new Date(blog.sys.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      {image
        ? <img className="article-hero" src={image} alt={blog.fields.title || ''} />
        : <div className="article-hero article-placeholder">Sunday Table</div>}

      <div className="article-body">
        {typeof content === 'string'
          ? content.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)
          : content?.nodeType
            ? documentToReactComponents(content, options)
            : <p>{blog.fields.description || 'Recipe details are coming soon.'}</p>}
      </div>
    </article>
  );
};

export default SingleBlog;
