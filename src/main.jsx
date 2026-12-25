/* eslint-disable react-refresh/only-export-components */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';

import App from './App.jsx';
import Blog from './blogpage/Blog.jsx';
import SingleBlog from './blogpage/SingleBlog.jsx';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <main style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', textAlign: 'center', background: '#f7f3ea' }}>
    <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 64, marginBottom: 8 }}>Page not found</h1>
    <Link to="/" style={{ color: '#25241f' }}>Return home</Link>
  </main>
);

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />
  },
  
  {
    path: '/blog',
    element: <Blog />
  },
  {
    path: '/blog/:id',
    element: <SingleBlog />
  },
  {
    path: '*',
    element: <NotFound />
  }
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
