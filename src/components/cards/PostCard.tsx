import Link from 'next/link';
import SafeImage from '@/components/SafeImage';
import type { Post } from '@/lib/types';

export default function PostCard({ post, priority }: { post: Post; priority: boolean }) {
  const date = post.date.slice(0, 10);
  return (
    <article>
      <Link className="post-row" href={'/blog/' + post.slug}>
        <time dateTime={date}>{date.replaceAll('-', '.')}</time>
        <div className="post-copy">
          <h2 className="line-clamp-2" title={post.title}>
            {post.title}
          </h2>
          {post.description?.trim() && <p className="line-clamp-2">{post.description}</p>}
          {!!post.tags?.length && (
            <div className="post-tags">
              {post.tags.slice(0, 3).map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
          )}
        </div>
        {post.thumbnail && (
          <div className="post-art">
            <SafeImage
              src={post.thumbnail}
              alt=""
              fill
              sizes="(max-width: 760px) 88px, 160px"
              priority={priority}
              className="object-cover"
            />
          </div>
        )}
      </Link>
    </article>
  );
}
