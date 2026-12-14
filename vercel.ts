const backend = process.env.STUDYHUB_ORIGIN;
if (backend && (!backend.startsWith("https://") || new URL(backend).origin !== backend))
  throw Error("STUDYHUB_ORIGIN phải là origin HTTPS, không kèm đường dẫn");

export const config = {
  framework: "vite",
  installCommand: "npm ci --include=dev --ignore-scripts",
  buildCommand: "npm run build:vercel",
  outputDirectory: "dist-vercel",
  headers: [
    { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
    { source: "/pdf/:file", headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; sandbox" }] },
  ],
  rewrites: backend
    ? [
        { source: "/api/:path*", destination: `${backend}/api/:path*` },
        { source: "/pdf/:file", destination: `${backend}/pdf/:file` },
      ]
    : [
        { source: "/api/catalog", destination: "/demo/catalog.json" },
        { source: "/api/health", destination: "/demo/status.txt" },
      ],
};
