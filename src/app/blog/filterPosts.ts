import type { Post } from '@/lib/types';

function searchableText(post: Post) {
  return [post.title, post.description, ...(post.tags ?? [])].join(' ').toLowerCase();
}

export function filterPosts(posts: Post[], selectedTag: string, term: string) {
  return posts.filter((post) => {
    const matchesTag = !selectedTag || post.tags?.includes(selectedTag);
    const matchesKeyword = !term || searchableText(post).includes(term);
    return matchesTag && matchesKeyword;
  });
}
