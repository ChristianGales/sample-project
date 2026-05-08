


/** @type {import('next').NextConfig} */
import ForkTsCheckerWebpackPlugin from 'fork-ts-checker-webpack-plugin';
import withBundleAnalyzer from '@next/bundle-analyzer';
import TerserPlugin from 'terser-webpack-plugin'; // Add Terser

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig = bundleAnalyzer({
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      config.plugins.push(new ForkTsCheckerWebpackPlugin());
    }

    // Use Terser for production builds
    if (!dev && !isServer) {
      config.optimization.minimizer = [
        new TerserPlugin({
          terserOptions: {
            compress: {
              drop_console: true, // Remove console statements
            },
            mangle: true, // Shorten variable names
          },
        }),
      ];
    }

    return config;
  },

  // Optional: Adjust on-demand entries for better caching
  onDemandEntries: {
    maxInactiveAge: 30 * 1000, // Keep pages in memory for 30 seconds
    pagesBufferLength: 3, // Buffer up to 3 pages
  },
  // ESLint configuration
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  
  
  // output: 'standalone',
  //output: 'export',

});

export default nextConfig;
