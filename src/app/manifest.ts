import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Rana | Systems & Security Center & Free Toolbox',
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
        src: '/md-102.png',
        sizes: '512x512',
        type: 'image/png'
      },
      {
        src: '/az-104.png',
        sizes: '512x512',
        type: 'image/png'
      }
    ]
  };
}
