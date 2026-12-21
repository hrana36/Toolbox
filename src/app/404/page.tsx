import type { Metadata } from 'next';
import NotFound from '../not-found';

export const metadata: Metadata = {
  title: '404 — Page Not Found',
  robots: {
    index: false,
    follow: false
  }
};

export default function Page404() {
  return <NotFound />;
}
