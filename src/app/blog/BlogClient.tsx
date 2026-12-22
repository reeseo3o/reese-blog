'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PostCard from '@/components/cards/PostCard';
import type { Post } from '@/lib/types';

const PAGE_SIZE = 9;
const TOP_TAGS = 5;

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
  const params = useSearchParams();
  const selected = params.get('tag') || '';
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState(params.get('q') ?? '');
  useEffect(() => {
    function restoreSearch() {
      setQuery(new URLSearchParams(window.location.search).get('q') ?? '');
    }
    window.addEventListener('popstate', restoreSearch);
    return () => window.removeEventListener('popstate', restoreSearch);
  }, []);

  function search(value: string) {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set('q', value);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  }

  function resetFilters() {
    const url = new URL(window.location.href);
    url.searchParams.delete('q');
    url.searchParams.delete('tag');
    setQuery('');
    window.history.pushState(null, '', url);
  }

  const term = query.trim().toLowerCase();
  const visible = posts.filter(
    (post) =>
      (!selected || post.tags?.includes(selected)) &&
      (!term ||
        [post.title, post.description, ...(post.tags ?? [])]
          .join(' ')
          .toLowerCase()
          .includes(term)),
  );
  const primaryTags = tags.slice(0, TOP_TAGS);
  const extraTags = tags.slice(TOP_TAGS);
  if (!expanded && extraTags.includes(selected)) primaryTags.push(selected);

  function tagButton(tag: string) {
    return (
      <button key={tag} aria-pressed={selected === tag} onClick={() => choose(tag)}>
        {tag || '전체'}
      </button>
    );
  }

  function choose(tag: string) {
    const url = new URL(window.location.href);
    if (tag) url.searchParams.set('tag', tag);
    else url.searchParams.delete('tag');
    window.history.pushState(null, '', url);
  }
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
      {tags.length > 0 && (
        <nav className="topics" aria-label="게시글 태그">
          <div className="topic-list">
            {tagButton('')}
            {primaryTags.map(tagButton)}
          </div>
          {extraTags.length > 0 && (
            <>
              <button
                aria-expanded={expanded}
                aria-controls="extra-topics"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? '태그 접기' : '태그 더보기'}
                <span aria-hidden />
              </button>
              <div id="extra-topics" inert={!expanded}>
                <div className="topic-list">{extraTags.map(tagButton)}</div>
              </div>
            </>
          )}
        </nav>
      )}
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
