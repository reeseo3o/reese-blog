import Link from 'next/link';
import { socialLinks } from '@/data/social';
import { Suspense } from 'react';
import { getRecentPosts } from '@/lib/notion';
import Tide from './Tide';
import './tide.css';

function Published({ date }: { date: string }) {
  const day = date.slice(0, 10);
  return <time dateTime={day}>{day.replaceAll('-', '.')}</time>;
}

async function RecentPosts() {
  const posts = await getRecentPosts(5).catch(() => null);
  if (!posts) return <p role="status">최근 글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>;
  if (!posts.length) return <p>지금은 표시할 글이 없어요.</p>;
  return posts.map((post) => (
    <Link key={post.id} href={'/blog/' + post.slug}>
      <span>{post.title}</span>
      <Published date={post.date} />
      {post.thumbnail && (
        <span
          aria-hidden
          className="entry-preview"
          style={{ backgroundImage: `url(/api/thumbnail/${post.id})` }}
        />
      )}
    </Link>
  ));
}

export default function HomeContent() {
  return (
    <div className="journal">
      <Tide />
      <section className="entries" id="writing">
        <div className="section-title">
          <h2>Blog</h2>
          <Link className="fade-underline" href="/blog">
            글 전체 보기
          </Link>
        </div>
        <Suspense fallback={<p role="status">최근 글을 불러오고 있어요.</p>}>
          <RecentPosts />
        </Suspense>
      </section>
      <nav aria-label="연락처">
        {socialLinks.map((link) => (
          <a className="fade-underline" key={link.href} href={link.href}>
            {link.name}
          </a>
        ))}
      </nav>
    </div>
  );
}
