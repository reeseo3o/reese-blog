import Link from 'next/link';
import type { NotionRichText } from '@/lib/types';
import { ReadingBody, CopyLink } from './ReadingTools';
import { notFound } from 'next/navigation';
import { getPosts, getPostBySlug, getPageBlocks, extractDescriptionFromBlocks } from '@/lib/notion';
import NotionRenderer from '@/components/notion/NotionRenderer';
import Comments from '@/components/Comments';
import type { Metadata } from 'next';

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 1800;

export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://reese-log.com';
  const url = `${siteUrl}/blog/${post.slug}`;

  let description = post.description;
  if (!description) {
    const blocks = await getPageBlocks(post.id);
    description = extractDescriptionFromBlocks(blocks) || post.title;
  }

  return {
    title: post.title,
    description,
    keywords: post.tags?.join(', '),
    authors: [{ name: 'Reese' }],
    openGraph: {
      title: post.title,
      description,
      url,
      type: 'article',
      publishedTime: post.date,
      authors: ['Reese'],
      tags: post.tags,
      images: post.thumbnail
        ? [
            {
              url: `${siteUrl}/api/thumbnail/${post.id}`,
              width: 1200,
              height: 630,
              alt: post.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
      images: post.thumbnail ? [`${siteUrl}/api/thumbnail/${post.id}`] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const [blocks, posts] = await Promise.all([
    getPageBlocks(post.id),
    getPosts().catch((error) => {
      console.error('인접 게시글을 가져오지 못했습니다.', error);
      return [];
    }),
  ]);
  const index = posts.findIndex((item) => item.id === post.id);
  const older = index >= 0 ? posts[index + 1] : undefined;
  const newer = index > 0 ? posts[index - 1] : undefined;
  const sections = blocks.flatMap((block) => {
    if (!['heading_1', 'heading_2', 'heading_3'].includes(block.type)) return [];
    const value = block[block.type] as { rich_text?: NotionRichText[] } | undefined;
    const title = value?.rich_text
      ?.map((item) => item.plain_text)
      .join('')
      .trim();
    return title ? [{ id: block.id, title, level: Number(block.type.at(-1)) }] : [];
  });

  return (
    <article className="post-sheet reading-page">
      <header className="post-intro">
        <div className="post-meta">
          <time dateTime={post.date}>{post.date.slice(0, 10).replaceAll('-', '.')}</time>
          {post.category && <span>{post.category}</span>}
          {post.tags?.map((tag) => (
            <Link key={tag} href={{ pathname: '/blog', query: { tag } }}>
              #{tag}
            </Link>
          ))}
        </div>
        <h1>{post.title}</h1>
        {post.description && <p>{post.description}</p>}
      </header>
      <ReadingBody key={post.id} sections={sections}>
        <NotionRenderer blocks={blocks} />
      </ReadingBody>
      <nav className="post-links" aria-label="다른 글">
        {older && (
          <Link href={'/blog/' + older.slug}>
            <span>이전 글</span>
            {older.title}
          </Link>
        )}
        {newer && (
          <Link href={'/blog/' + newer.slug}>
            <span>다음 글</span>
            {newer.title}
          </Link>
        )}
        <div>
          <Link href="/blog">← 글 전체 보기</Link>
          <CopyLink />
        </div>
      </nav>
      <Comments />
    </article>
  );
}
