# Sunday Table

A React/Vite food journal powered by Contentful.

## Local setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Add a Contentful Space ID and Delivery API access token
4. Start the app: `npm run dev`

```env
VITE_CONTENTFUL_SPACE_ID=your_space_id
VITE_CONTENTFUL_ACCESS_TOKEN=your_delivery_api_token
```

Vite exposes variables prefixed with `VITE_` to browser code. Only use a read-only Contentful Delivery API token in this app; do not use Preview or management credentials.

## Contentful workflow

Create entries in the `blogPost` content type and publish them before they appear in the site. The app uses these fields:

- `title` (Text)
- `description` (Text)
- `image` (Media)
- `content` (Rich text or Text)
- `category` (Text, optional)
- `author` (Text, optional)
- `categories` (Text list, optional)

The home page and recipe index request published `blogPost` entries by newest creation date. Entry changes may be cached by Contentful/CDN; allow a short propagation period after publishing.

## Checks

- `npm run lint`
- `npm run build`
