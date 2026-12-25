import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { BLOCKS } from '@contentful/rich-text-types';
import client from './contentful';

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
    return <div className="grid min-h-screen place-content-center bg-[#f7f3ea] text-center">Loading recipe…</div>;
  }

  if (error || !blog) {
    return (
      <div className="grid min-h-screen place-content-center gap-3 bg-[#f7f3ea] text-center">
        <h1 className="font-serif text-[54px]">{error ? 'Kitchen pause' : 'Recipe not found'}</h1>
        <p>{error || 'This post may have been removed.'}</p>
        <Link className="tap-target font-semibold text-[#25241f]" to="/blog">Back to recipes</Link>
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
    <article className="min-h-screen bg-[#fffdf8] text-[#25241f]">
      <header className="mx-auto flex h-[92px] w-[calc(100%-48px)] max-w-[1180px] items-center justify-between max-sm:h-[76px] max-sm:w-[calc(100%-28px)]">
        <Link className="flex items-center gap-3 font-serif text-[21px] no-underline max-sm:text-lg" to="/" aria-label="Sunday Table home">
          <span className="grid size-[38px] place-items-center rounded-full border border-[#25241f] font-sans text-[11px] max-sm:size-[34px]">ST</span>
          <span className="max-sm:hidden">Sunday Table</span>
        </Link>
        <Link className="tap-target inline-flex items-center text-sm font-semibold no-underline" to="/blog">← All recipes</Link>
      </header>

      <div className="animate-reveal mx-auto mb-12 mt-16 w-[min(780px,calc(100%-48px))] text-center max-sm:w-[calc(100%-28px)]">
        <p className="mb-[18px] text-xs font-semibold uppercase tracking-[.16em] text-[#b84d36]">{blog.fields.category || 'From the kitchen'}</p>
        <h1 className="font-serif text-[94px] font-normal leading-[.92] tracking-[-.03em] max-lg:text-[72px] max-sm:text-[55px]">{blog.fields.title}</h1>
        {blog.fields.description && <p className="mx-auto mb-5 mt-7 max-w-[620px] text-lg leading-relaxed text-[#686459]">{blog.fields.description}</p>}
        <div className="flex justify-center gap-6 text-xs font-semibold uppercase tracking-[.08em] text-[#777367] max-sm:flex-wrap max-sm:gap-3">
          <span>{blog.fields.author || 'Sunday Table'}</span>
          <span>{new Date(blog.sys.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      {image
        ? <div className="mx-auto mb-16 h-[620px] w-[min(1180px,calc(100%-48px))] overflow-hidden bg-[#ded8cb] max-sm:h-[min(430px,70vw)] max-sm:w-full">
            <img className="animate-scale-in block h-full w-full object-contain" src={image} alt={blog.fields.title || ''} />
          </div>
        : <div className="mx-auto mb-16 grid h-[620px] w-[min(1180px,calc(100%-48px))] place-items-center bg-[#ded8cb] font-serif text-[38px] max-sm:h-[430px] max-sm:w-full">Sunday Table</div>}

      <div className="mx-auto mb-28 w-[min(680px,calc(100%-48px))] font-serif text-[19px] leading-[1.78] [&_blockquote]:my-10 [&_blockquote]:border-l-[3px] [&_blockquote]:border-[#b84d36] [&_blockquote]:pl-7 [&_h2]:mt-12 [&_h2]:text-[42px] [&_h3]:mt-12 [&_h3]:text-[32px] [&_img]:h-auto [&_img]:w-full [&_p]:mb-6 [&_ul]:mb-7 [&_ol]:mb-7">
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
