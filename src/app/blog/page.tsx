import { getPosts } from '@/lib/notion';
import BlogClient from '@/app/blog/BlogClient';
import type { Metadata } from 'next';
import { connection } from 'next/server';

export const metadata: Metadata = {
  title: 'Blog',
  description: '개발 경험과 학습한 내용을 기록합니다',
};

export default async function BlogPage() {
  // Render the URL's search and tag filters in the first HTML. getPosts caches the Notion data.
  await connection();
  const posts = await getPosts();
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of new Set(post.tags)) {
      if (tag.trim()) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  const tags = [...counts].sort((a, b) => b[1] - a[1]).map(([tag]) => tag);
  // The thumbnail endpoint resolves expiring Notion URLs on demand.
  const summaries = posts.map((post) => ({
    ...post,
    thumbnail: post.thumbnail ? '/api/thumbnail/' + post.id : undefined,
  }));
  return <BlogClient posts={summaries} tags={tags} />;
}
