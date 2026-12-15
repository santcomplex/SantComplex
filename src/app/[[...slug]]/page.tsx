import type { Metadata } from 'next';
import ClientOnly from '@/spa/ClientOnly';
import { pageDescriptions, pageTitles } from '@/spa/routes';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug = [] } = await params;
  const pathname = slug.length > 0 ? `/${slug.join('/')}` : '/';

  return {
    title: { absolute: pageTitles[pathname] || 'Sant Complex' },
    description: pageDescriptions[pathname] || 'Sant Complex — Goraya Road, Jandiala Manjki.',
  };
}

export default function Page() {
  return <ClientOnly />;
}
