import type { NextConfig } from 'next'

// Plain HTML, CSS and JS in /out, so it can be hosted anywhere. Each page is a
// folder with an index.html, which every static host serves the same way.
const config: NextConfig = { output: 'export', trailingSlash: true, devIndicators: false }

export default config
