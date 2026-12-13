import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/styles/liquid.css'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: false,
  clean: true,
  // no `treeshake`: its Rollup pass drops the directive below. esbuild still
  // tree-shakes the bundle
  external: ['react', 'react-dom'],
  // the stylesheet ships alongside the JS; consumers import it once

  // every component uses state or context, so Next.js and other server
  // component hosts need the bundle marked as client code
  banner: { js: "'use client';" },

  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
