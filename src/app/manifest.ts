import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Rana Toolbox',
    short_name: 'Rana Toolbox',
    description:
      'Bilingual (English & বাংলা) Systems Operations & Cloud Security hub with 30+ zero-upload browser utilities for PDF, ATS Resume, SSL/DNS, Developer, and Bangladesh essentials.',
    start_url: '/',
    display: 'standalone',
    background_color: '#070b13',
    theme_color: '#06b6d4',
    categories: ['utilities', 'productivity', 'security', 'developer'],
    icons: [
      {
        src: '/favicon-48x48.png',
        sizes: '48x48',
        type: 'image/png'
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml'
      }
    ]
  };
}
