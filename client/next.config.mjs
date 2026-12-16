/** @type {import('next').NextConfig} */
export default {
  // Unsplash resizes on its own CDN, so we hand it the width instead of
  // downloading full-size originals through Next's optimizer.
  images: { loader: 'custom', loaderFile: './lib/unsplashLoader.js' },
};
