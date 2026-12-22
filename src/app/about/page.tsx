import Link from 'next/link';
import { socialLinks } from '@/data/social';

const articles = {
  errors: 'error-as-ux-react-error-handling',
  performance: 'Improving-lcp-using-cloudfront-and-lambda-edge',
  ai: 'ai-era-programming-yes-and',
} as const;

const copy = {
  ko: {
    language: '소개 언어',
    intro: '안녕하세요. 제품을 만드는 엔지니어 Reese입니다.',
    bio: [
      '프런트엔드를 중심으로 일합니다. 기능을 설계할 때는 사용자가 어디에서 막히는지부터 살펴봅니다.',
      '화면을 구현하고 나면 기다리는 시간이 줄었는지, 문제가 생겨도 하던 일을 이어갈 수 있는지 확인합니다.',
    ],
    focus: '관심 분야',
    interests: '사용자 경험, UI 아키텍처, AI를 활용한 제품 개발',
    tools: '주요 기술',
    contact: '연락처',
    work: '일하는 방식',
    all: '글 전체 보기',
    principles: [
      {
        title: '사용자가 다음에 할 일을 생각합니다',
        body: [
          '저장에 실패했다면 입력한 내용은 그대로 남아 있어야 합니다.',
          '에러 메시지를 쓸 때도 사용자가 무엇을 다시 시도할 수 있는지 함께 고민합니다.',
        ],
        label: '에러도 UX다',
        slug: articles.errors,
      },
      {
        title: '변화는 측정해서 확인합니다',
        body: [
          '이미지 크기와 전송 방식을 바꾸면 사용자가 얼마나 덜 기다리게 될까요?',
          '화면에서 가장 큰 콘텐츠가 나타나기까지 걸리는 시간(LCP)을 기준으로 살펴봅니다.',
        ],
        label: '이미지 리사이징으로 LCP 개선하기',
        slug: articles.performance,
      },
      {
        title: 'AI와 함께 일하는 방법을 탐구합니다',
        body: [
          'AI가 코드를 쓰는 동안 엔지니어는 어떤 문제를 정의하고, 어떤 판단을 직접 내려야 할까요?',
          '이 질문을 따라 읽은 글을 번역하고 배운 점을 기록합니다.',
        ],
        label: 'AI 시대에도 프로그래밍을 계속 해도 될까요? (번역)',
        slug: articles.ai,
      },
    ],
  },
  en: {
    language: 'Language',
    intro: 'Hi, I’m Reese, a product engineer.',
    bio: [
      'I work primarily on the frontend.',
      'Before designing a feature, I\u00a0look for where people get stuck.',
      'After I build it, I check how\u00a0long they have to wait',
      'and whether they can pick up where they\u00a0left\u00a0off when something goes wrong.',
    ],
    focus: 'Interests',
    interests: 'User experience, UI architecture, AI in product development',
    tools: 'Tools',
    contact: 'Contact',
    work: 'How I work',
    all: 'View all posts',
    principles: [
      {
        title: 'Design for the next step',
        body: [
          'If saving fails, the user’s\u00a0draft should still be there.',
          'When I write an error message, I\u00a0think\u00a0about what they can do to recover.',
        ],
        label: 'Errors are part of the experience (Korean)',
        slug: articles.errors,
      },
      {
        title: 'Measure the change',
        body: [
          'How much sooner can\u00a0people see the main image?',
          'I use Largest\u00a0Contentful\u00a0Paint to understand',
          'the effect of resizing images and changing how they’re delivered.',
        ],
        label: 'Improving LCP with image resizing (Korean)',
        slug: articles.performance,
      },
      {
        title: 'Explore how engineers work with AI',
        body: [
          'When AI writes code, which\u00a0problems should engineers define',
          'and which decisions should we make ourselves?',
          'I translate and write about what I\u00a0read as I explore these questions.',
        ],
        label: 'Should we keep programming in the age of AI? (Korean translation)',
        slug: articles.ai,
      },
    ],
  },
} as const;
function AboutParagraph({ lines }: { lines: readonly string[] }) {
  return (
    <p className="about-paragraph">
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </p>
  );
}

export default async function AboutPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const lang = (await searchParams).lang === 'en' ? 'en' : 'ko';
  const text = copy[lang];
  return (
    <div lang={lang} className="index-page about-page">
      <div className="page-heading">
        <h1>About</h1>
        <nav aria-label={text.language}>
          {(['ko', 'en'] as const).map((code) => (
            <Link
              className="fade-underline"
              key={code}
              href={code === 'ko' ? '/about' : '/about?lang=en'}
              replace
              scroll={false}
              aria-current={code === lang ? 'page' : undefined}
            >
              {code.toUpperCase()}
            </Link>
          ))}
        </nav>
      </div>
      <section>
        <h2>Product Engineer</h2>
        <div>
          <p className="intro">{text.intro}</p>
          <AboutParagraph lines={text.bio} />
        </div>
      </section>
      <dl>
        <dt>{text.focus}</dt>
        <dd>{text.interests}</dd>
        <dt>{text.tools}</dt>
        <dd>React · Next.js · TypeScript</dd>
        <dt>{text.contact}</dt>
        <dd className="contacts">
          {socialLinks.map((link) => (
            <a className="fade-underline" key={link.href} href={link.href}>
              {link.name}
            </a>
          ))}
        </dd>
      </dl>
      <section>
        <h2>{text.work}</h2>
        <div>
          {text.principles.map(({ title, body, label, slug }) => (
            <article key={slug}>
              <h3>{title}</h3>
              <AboutParagraph lines={body} />
              <Link href={'/blog/' + slug}>{label}</Link>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Blog</h2>
        <Link href="/blog">{text.all}</Link>
      </section>
    </div>
  );
}
