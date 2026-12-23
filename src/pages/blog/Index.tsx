import type { MetaFunction } from 'react-router';
import Footer from '../../components/Footer';
import SiteHeader from '../../components/SiteHeader';
import PostCard from '../../components/blog/PostCard';
import { getAllPosts } from '../../lib/blog.server';

export async function loader() {
  const posts = getAllPosts();
  return { posts };
}

export async function clientLoader() {
  const { getAllPosts: getPosts } = await import('../../lib/blog');
  return { posts: getPosts() };
}

type LoaderData = Awaited<ReturnType<typeof loader>>;

export const meta: MetaFunction<typeof loader> = ({ loaderData: data }) => {
  const title = 'Blog | UVerify';
  const description =
    'Insights on blockchain document certification, Cardano, digital trust, and developer resources from the UVerify team.';
  const url = 'https://uverify.io/blog';
  const image = 'https://uverify.io/og-image.png';
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: image },
    { property: 'og:url', content: url },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'UVerify Blog',
        url,
        description,
        publisher: {
          '@type': 'Organization',
          name: 'UVerify',
          url: 'https://uverify.io',
        },
        blogPost: (data?.posts ?? []).map((p) => ({
          '@type': 'BlogPosting',
          headline: p.frontmatter.title,
          url: `https://uverify.io/blog/${p.slug}`,
          datePublished: p.frontmatter.publishedAt,
        })),
      },
    },
  ];
};

export default function BlogIndex({
  loaderData,
}: {
  loaderData: LoaderData;
}) {
  const { posts } = loaderData;

  return (
    <div className="min-h-screen bg-main-gradient text-white">
      <SiteHeader />

      <div className="max-w-3xl mx-auto px-6 pt-28 pb-16">
        <h1 className="text-4xl font-bold mb-2 text-white">Blog</h1>
        <div className="h-px bg-gradient-to-r from-cyan-400/50 to-transparent mb-4" />
        <p className="text-white/70 mb-10">
          Insights on blockchain document certification, Cardano, digital trust,
          and developer resources from the UVerify team.
        </p>

        {posts.length === 0 ? (
          <p className="text-white/50">No posts yet — check back soon.</p>
        ) : (
          <ul className="space-y-6" role="list">
            {posts.map((post) => (
              <li key={post.slug}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="pb-10 text-white/55">
        <Footer />
      </div>
    </div>
  );
}
