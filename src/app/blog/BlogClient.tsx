'use client';

import { useEffect, useRef, useState } from 'react';
import TagFilter from '@/app/blog/TagFilter';
import { useBlogFilters } from '@/app/blog/useBlogFilters';
import { filterPosts } from '@/app/blog/filterPosts';
import PostCard from '@/components/cards/PostCard';
import type { Post } from '@/lib/types';

const PAGE_SIZE = 9;

function Results({ posts }: { posts: Post[] }) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const more = useRef<HTMLButtonElement>(null);
  const hasMore = limit < posts.length;
  useEffect(() => {
    const button = more.current;
    if (!button || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        setLimit((n) => n + PAGE_SIZE);
      }
    });
    observer.observe(button);
    return () => observer.disconnect();
  }, [hasMore, limit]);
  return (
    <>
      {posts.slice(0, limit).map((post, index) => (
        <PostCard key={post.id} post={post} priority={index === 0} />
      ))}
      {hasMore && (
        <button className="more" ref={more} onClick={() => setLimit((n) => n + PAGE_SIZE)}>
          글 더 보기
        </button>
      )}
    </>
  );
}

export default function BlogClient({ posts, tags }: { posts: Post[]; tags: string[] }) {
  const { query, selected, search, choose, resetFilters } = useBlogFilters();
  const term = query.trim().toLowerCase();
  const visible = filterPosts(posts, selected, term);
  return (
    <div className="index-page">
      <div className="page-heading">
        <h1>Blog</h1>
        <label className="search-field">
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <circle cx="8" cy="8" r="6" />
            <path d="m12.5 12.5 5 5" />
          </svg>
          <input
            type="search"
            aria-label="제목, 요약, 태그로 글 검색"
            placeholder="글 검색"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <TagFilter tags={tags} selected={selected} onSelect={choose} />
      <span className="sr-only" role="status">
        검색 결과 {visible.length}개
      </span>
      {visible.length ? (
        <Results key={JSON.stringify([selected, term])} posts={visible} />
      ) : (
        <div className="empty">
          {posts.length ? (
            <>
              <p>조건에 맞는 글이 없어요.</p>
              <button onClick={resetFilters}>검색과 태그 초기화</button>
            </>
          ) : (
            <p>아직 공개된 글이 없어요.</p>
          )}
        </div>
      )}
    </div>
  );
}
