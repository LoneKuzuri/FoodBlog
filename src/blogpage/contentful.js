import { createClient } from 'contentful';

const space = import.meta.env.VITE_CONTENTFUL_SPACE_ID || 'veyqarpf03ps';
const accessToken = import.meta.env.VITE_CONTENTFUL_ACCESS_TOKEN || 'hMxyU2UdGIuHUDbktqwDOp66wp3YCU7ksObFxe2IFC4';

const client = createClient({
  space,
  accessToken,
});

export default client;
