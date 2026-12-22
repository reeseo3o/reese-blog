import Link from 'next/link';
import { socialLinks } from '@/data/social';
import type { Post } from '@/lib/types';
import Tide from './Tide';
import './tide.css';

function Published({ date }: { date: string }) {
  const day = date.slice(0, 10);
  return <time dateTime={day}>{day.replaceAll('-', '.')}</time>;
}

export default function HomeContent({ posts }: { posts: Post[] }) {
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
        {posts.length === 0 && <p>지금은 표시할 글이 없어요.</p>}
        {posts.map((post) => (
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
        ))}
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
