import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import client from './contentful';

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
    <div className="min-h-screen bg-[#f7f3ea] text-[#25241f]">
      <header className="mx-auto flex h-[92px] w-[calc(100%-48px)] max-w-[1180px] items-center justify-between max-sm:h-[76px] max-sm:w-[calc(100%-28px)]">
        <Link className="flex items-center gap-3 font-serif text-[21px] no-underline" to="/" aria-label="Sunday Table home">
          <span className="grid size-[38px] place-items-center rounded-full border border-[#25241f] font-sans text-[11px]">ST</span>
          <span className="max-sm:hidden">Sunday Table</span>
        </Link>
        <Link className="tap-target inline-flex items-center text-sm font-semibold no-underline" to="/">← Home</Link>
      </header>

      <main className="mx-auto w-[calc(100%-48px)] max-w-[1180px] pb-24 max-sm:w-[calc(100%-28px)]">
        <section className="animate-reveal border-b border-[#ded8cb] py-[70px] max-sm:py-12">
          <p className="mb-[18px] text-xs font-semibold uppercase tracking-[.16em] text-[#b84d36]">The recipe collection</p>
          <h1 className="mb-4 font-serif text-[86px] font-normal leading-[.95] max-sm:text-[54px]">What shall we cook?</h1>
          <p className="max-w-[560px] text-lg leading-relaxed text-[#6b675d]">Fresh ideas, reliable classics, and the dishes worth repeating.</p>
        </section>

        <div className="grid grid-cols-[auto_1fr_180px] items-center gap-[18px] py-6 max-lg:grid-cols-[1fr_180px] max-sm:grid-cols-1">
          <label className="text-xs font-semibold uppercase tracking-[.12em] max-lg:col-span-2 max-sm:col-span-1" htmlFor="recipe-filter">Search the collection</label>
          <input className="min-h-11 w-full border-0 border-b border-[#25241f] bg-transparent px-1 outline-none" id="recipe-filter" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Recipe or ingredient" />
          <select className="min-h-11 w-full border-0 border-b border-[#25241f] bg-transparent" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort recipes">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1" aria-label="Loading recipes">
            {[0, 1, 2, 4, 5, 6].map((item) => <div className="h-[410px] animate-pulse bg-[#ded8cb]" key={item} />)}
          </div>
        ) : error ? (
          <div className="bg-[#fffdf8] p-16 text-center"><h2 className="font-serif text-[38px]">Kitchen pause</h2><p>{error}</p><button className="tap-target border-b border-[#25241f]" onClick={() => window.location.reload()}>Try again</button></div>
        ) : filtered.length ? (
          <div className="grid grid-cols-3 gap-x-6 gap-y-10 max-lg:grid-cols-2 max-sm:grid-cols-1">
            {filtered.map((blog, index) => {
              const image = getImageUrl(blog);
              const date = new Date(blog.sys.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
              return (
                <Link className="group animate-reveal text-[#25241f] no-underline" style={{ animationDelay: `${Math.min(index * 70, 420)}ms` }} to={`/blog/${blog.sys.id}`} key={blog.sys.id}>
                  <div className="grid h-[280px] place-items-center overflow-hidden bg-[#ded8cb] font-serif text-3xl max-sm:h-[300px]">
                    {image ? <img className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" src={image} alt="" loading="lazy" /> : <span>Sunday Table</span>}
                  </div>
                  <div className="pt-[18px]">
                    <span className="text-[11px] font-semibold uppercase tracking-[.1em] text-[#b84d36]">{date}</span>
                    <h2 className="my-2 font-serif text-[30px] font-normal leading-[1.05]">{blog.fields.title}</h2>
                    {blog.fields.description && <p className="text-[#716d61]">{blog.fields.description}</p>}
                    <strong className="mt-2 inline-block border-b border-[#25241f] text-[13px]">Read recipe →</strong>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#fffdf8] p-16 text-center">
            <h2 className="font-serif text-[38px]">No recipes found</h2>
            <p>Try a different search.</p>
            <button className="tap-target border-b border-[#25241f]" onClick={() => setSearch('')}>Clear search</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Blog;
