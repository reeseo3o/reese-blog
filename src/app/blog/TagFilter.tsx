import { useState } from 'react';

const TOP_TAGS = 5;

type Props = {
  tags: string[];
  selected: string;
  onSelect: (tag: string) => void;
};

export default function TagFilter({ tags, selected, onSelect }: Props) {
  const [expanded, setExpanded] = useState(false);
  if (!tags.length) return null;
  const primaryTags = tags.slice(0, TOP_TAGS);
  const extraTags = tags.slice(TOP_TAGS);
  if (!expanded && extraTags.includes(selected)) primaryTags.push(selected);

  function tagButton(tag: string) {
    return (
      <button
        className="fade-underline"
        key={tag}
        aria-pressed={selected === tag}
        onClick={() => onSelect(tag)}
      >
        {tag || '전체'}
      </button>
    );
  }

  return (
    <nav className="topics" aria-label="게시글 태그">
      <div className="topic-list">
        {tagButton('')}
        {primaryTags.map(tagButton)}
      </div>
      {extraTags.length > 0 && (
        <>
          <button
            className="fade-underline"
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
  );
}
