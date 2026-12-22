'use client';
export default function BlogError({ reset }: { reset: () => void }) {
  return (
    <div className="index-page empty" role="alert">
      <p>글을 불러오지 못했어요.</p>
      <button onClick={reset}>다시 시도</button>
    </div>
  );
}
