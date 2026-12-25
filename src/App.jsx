import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import client from './blogpage/contentful';

const categories = ['All', 'Breakfast', 'Dinner', 'Desserts', 'Vegetarian'];

const imageUrl = (entry) => {
  const url = entry?.fields?.image?.fields?.file?.url;
  return url ? (url.startsWith('http') ? url : `https:${url}`) : null;
};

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

  const filteredPosts = useMemo(() => posts.filter((post) => {
    const searchable = [post.fields.title, post.fields.description, ...(post.fields.categories || [])].join(' ').toLowerCase();
    const term = query.trim().toLowerCase();
    return (!term || searchable.includes(term))
      && (category === 'All' || searchable.includes(category.toLowerCase()));
  }), [posts, query, category]);

  return (
    <div id="top" className="min-h-screen bg-[#f7f3ea] text-[#25241f]">
      <header className="mx-auto flex h-[92px] w-[calc(100%-48px)] max-w-[1180px] items-center justify-between max-sm:h-[76px] max-sm:w-[calc(100%-28px)]">
        <Link className="flex items-center gap-3 font-serif text-[21px] no-underline" to="/" aria-label="Sunday Table home">
          <span className="grid size-[38px] place-items-center rounded-full border border-[#25241f] font-sans text-[11px]">ST</span>
          <span className="max-[380px]:hidden">Sunday Table</span>
        </Link>
        <nav className="flex items-center gap-8 text-sm font-semibold max-sm:gap-3" aria-label="Primary navigation">
          <Link className="tap-target transition-opacity hover:opacity-60" to="/blog">Recipes</Link>
          <a className="tap-target max-sm:hidden" href="#journal">Journal</a>
          <a className="tap-target" href="#about">About</a>
        </nav>
      </header>

      <main>
        <section className="mx-auto mb-24 grid min-h-[590px] w-[calc(100%-48px)] max-w-[1180px] grid-cols-[43%_57%] overflow-hidden bg-[#fffdf8] max-lg:grid-cols-1 max-sm:w-[calc(100%-28px)]">
          <div className="flex flex-col items-start justify-center px-[58px] py-[70px] max-lg:px-10 max-sm:px-6 max-sm:py-11">
            <p className="mb-[18px] text-xs font-semibold uppercase tracking-[.16em] text-[#b84d36] animate-reveal">Everyday recipes for good company</p>
            <h1 className="mb-6 font-serif text-[88px] leading-[.88] tracking-[-.035em] max-xl:text-[72px] max-sm:text-[58px] animate-reveal animation-delay-100">Cook something<br /><em className="font-normal text-[#b84d36]">wonderful.</em></h1>
            <p className="mb-8 max-w-[430px] leading-relaxed text-[#666257] animate-reveal animation-delay-200">Simple, feel-good food for busy weeknights, slow Sundays, and all the tables in between.</p>
            <Link className="tap-target inline-flex items-center gap-7 bg-[#25241f] px-5 py-4 text-sm font-semibold text-white no-underline transition-transform duration-300 hover:-translate-y-1 animate-reveal animation-delay-300" to="/blog">Explore recipes <span>→</span></Link>
          </div>
          <div className="relative min-h-[590px] overflow-hidden bg-[#ded8cb] max-lg:min-h-[480px] max-sm:min-h-[410px]" role="img" aria-label="Seasonal dishes served on a table">
            {posts[0] && imageUrl(posts[0])
              ? <img className="absolute inset-0 h-full w-full object-cover animate-scale-in" src={imageUrl(posts[0])} alt="" />
              : <div className="grid h-full min-h-[inherit] place-items-center bg-gradient-to-br from-[#ded7c7] to-[#f1ede2] font-serif text-3xl text-[#767163]">Seasonal favorites</div>}
            <div className="absolute bottom-6 right-6 w-[230px] bg-[#fffdf8] p-[18px] animate-reveal animation-delay-500 max-sm:right-3 max-sm:bottom-3">
              <span className="block text-[11px] font-semibold uppercase tracking-[.12em] text-[#b84d36]">Today’s favorite</span>
              <strong className="mt-2 block font-serif text-xl leading-tight">{posts[0]?.fields?.title || 'A fresh table awaits'}</strong>
            </div>
          </div>
        </section>

        <section id="journal" className="mx-auto mb-24 w-[calc(100%-48px)] max-w-[1180px] max-sm:w-[calc(100%-28px)]">
          <div className="mb-8 flex items-end justify-between gap-8 max-sm:flex-col max-sm:items-start">
            <div><p className="mb-[18px] text-xs font-semibold uppercase tracking-[.16em] text-[#b84d36]">Find your next favorite</p><h2 className="font-serif text-[58px] leading-none max-sm:text-[46px]">From the kitchen</h2></div>
            <div className="flex w-full items-center border-b border-[#25241f] max-sm:max-w-full">
              <label className="mr-3 text-xs font-semibold uppercase" htmlFor="recipe-search">Search</label>
              <input id="recipe-search" className="w-[180px] bg-transparent py-3 outline-none max-sm:w-full" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “pasta”" />
            </div>
          </div>
          <div className="mb-7 flex gap-2 overflow-x-auto pb-1" aria-label="Recipe categories">
            {categories.map((item) => (
              <button key={item} onClick={() => setCategory(item)} className={`tap-target shrink-0 rounded-full border px-4 py-2 ${category === item ? 'border-[#25241f] bg-[#25241f] text-white' : 'border-[#ded8cb] bg-transparent'}`}>{item}</button>
            ))}
          </div>
          {loading ? <div className="grid grid-cols-3 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1">{[0,1,2].map(i => <div key={i} className="h-[370px] animate-pulse bg-[#e8e2d6]" />)}</div>
            : filteredPosts.length ? <div className="grid grid-cols-3 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1">
              {filteredPosts.slice(0,6).map((post, index) => (
                <Link key={post.sys.id} to={`/blog/${post.sys.id}`} className={`group text-[#25241f] no-underline animate-reveal ${index === 0 ? 'col-span-2 grid grid-cols-[58%_42%] bg-[#fffdf8] max-lg:col-span-2 max-sm:col-span-1 max-sm:block' : ''}`}>
                  <div className={`overflow-hidden bg-[#ded8cb] ${index === 0 ? 'h-[390px] max-sm:h-[280px]' : 'h-[250px]'}`}>
                    {imageUrl(post) ? <img className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" src={imageUrl(post)} alt="" loading="lazy" /> : <div className="grid h-full place-items-center font-serif">Sunday Table</div>}
                  </div>
                  <div className={`pt-5 ${index === 0 ? 'self-end p-8 max-sm:px-5' : ''}`}>
                    <span className="text-[11px] font-semibold uppercase tracking-[.12em] text-[#b84d36]">{post.fields.category || 'From the kitchen'}</span>
                    <h3 className={`mt-2 font-serif font-normal leading-[1.05] ${index === 0 ? 'text-[38px]' : 'text-[28px]'}`}>{post.fields.title}</h3>
                    {post.fields.description && <p className="mt-2 text-[#716d61]">{post.fields.description}</p>}
                    <span className="mt-3 inline-block border-b border-[#25241f] text-[13px] font-semibold">View recipe →</span>
                  </div>
                </Link>
              ))}
            </div>
            : <div className="bg-[#fffdf8] p-16 text-center"><h3 className="font-serif text-[32px]">No dishes found</h3><p>Try another search or category.</p><button className="tap-target border-b border-[#25241f]" onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</button></div>}
        </section>

        <section id="about" className="grid w-full grid-cols-2 gap-24 bg-[#fffdf8] px-[max(24px,calc((100%-1180px)/2))] py-24 max-lg:grid-cols-1 max-lg:gap-10 max-sm:py-[70px]">
          <div><p className="mb-[18px] text-xs font-semibold uppercase tracking-[.16em] text-[#b84d36]">Our story</p><h2 className="max-w-[560px] font-serif text-[64px] font-normal leading-[.95] max-sm:text-[48px]">A little table with room for everyone.</h2></div>
          <div className="leading-[1.75] text-[#625f56]">
            <p className="mb-5 font-serif text-[28px] leading-[1.25] text-[#25241f]">Sunday Table started with a simple belief: memorable meals do not have to be complicated.</p>
            <p className="mb-5">We share approachable recipes, practical kitchen ideas, and seasonal dishes made for real schedules and real appetites.</p>
            <p>Every recipe is created to be clear, comforting, and worth returning to—because the best food is a reason to slow down and share a moment.</p>
            <div className="mt-9 grid grid-cols-3 gap-[18px] border-t border-[#ded8cb] pt-6 max-sm:grid-cols-1">
              {[['Simple','Clear steps and everyday ingredients'],['Seasonal','Good food that follows the year'],['Welcoming','Recipes for cooks at every level']].map(([title,copy]) => <div key={title} className="flex flex-col gap-1"><strong className="font-serif text-xl font-normal text-[#b84d36]">{title}</strong><span className="text-xs text-[#777367]">{copy}</span></div>)}
            </div>
          </div>
        </section>

        <section className="flex w-full items-end justify-between gap-10 bg-[#72806d] px-[max(24px,calc((100%-1180px)/2))] py-[72px] text-white max-lg:flex-col max-lg:items-start">
          <div><p className="mb-[18px] text-xs font-semibold uppercase tracking-[.16em] text-[#e9d7bb]">Notes from our kitchen</p><h2 className="max-w-[650px] font-serif text-[48px] leading-none max-sm:text-[39px]">Good food, delivered occasionally.</h2></div>
          <form className="flex min-w-[390px] border-b border-white max-lg:w-full max-lg:min-w-0 max-sm:grid max-sm:grid-cols-1 max-sm:border-b-0" onSubmit={(e) => e.preventDefault()}>
            <label className="sr-only" htmlFor="email">Email address</label>
            <input id="email" className="min-w-0 flex-1 bg-transparent py-3.5 text-white outline-none placeholder:text-white/70 max-sm:border-b max-sm:border-white" type="email" placeholder="Email address" />
            <button className="tap-target font-semibold max-sm:mt-4 max-sm:border max-sm:border-white" type="submit">Join the table</button>
          </form>
        </section>
      </main>

      <footer className="w-full bg-[#25241f] text-[#fffdf8]">
        <div className="mx-auto grid w-[calc(100%-48px)] max-w-[1180px] grid-cols-[1.4fr_1fr] gap-20 px-0 py-[70px] max-lg:grid-cols-1 max-lg:gap-12 max-sm:w-[calc(100%-28px)]">
          <div><Link className="flex items-center gap-3 font-serif text-[21px] no-underline" to="/"><span className="grid size-[38px] place-items-center rounded-full border border-[#fffdf8] font-sans text-[11px]">ST</span><span>Sunday Table</span></Link><p className="mt-6 max-w-[390px] leading-relaxed text-[#bbb7ac]">Approachable recipes and kitchen notes for everyday gathering.</p></div>
          <div className="grid grid-cols-2 gap-10 max-sm:grid-cols-2">
            {[['Explore',['All recipes','/blog'],['From the kitchen','#journal'],['Our story','#about']],['Sunday Table',['About','#about'],['Newsletter','#email'],['Recipe index','/blog']]].map(([title,...links]) => (
              <div key={title} className="flex flex-col items-start gap-3">
                <h3 className="mb-2 text-[11px] uppercase tracking-[.14em] text-[#d4c5ad]">{title}</h3>
                {links.map((link) => link[1].startsWith('/') ? <Link key={link[0]} className="tap-target text-sm no-underline" to={link[1]}>{link[0]}</Link> : <a key={link[0]} className="tap-target text-sm no-underline" href={link[1]}>{link[0]}</a>)}
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto grid w-[calc(100%-48px)] max-w-[1180px] grid-cols-3 border-t border-white/15 py-[22px] text-xs text-[#969187] max-sm:w-[calc(100%-28px)] max-sm:grid-cols-2">
          <p>© {new Date().getFullYear()} Sunday Table</p><p className="text-center max-sm:hidden">Recipes for real life.</p><a className="justify-self-end no-underline" href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}

export default App;
