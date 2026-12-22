import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: '프론트엔드 엔지니어 Reese의 관심 분야와 일하는 방식을 소개합니다.',
  openGraph: {
    title: 'About - Reese',
    description: '프론트엔드 엔지니어 Reese의 관심 분야와 일하는 방식을 소개합니다.',
    type: 'profile',
    images: [
      {
        url: '/images/og-image.png',
        width: 1600,
        height: 900,
        alt: 'Reese About Open Graph Image',
      },
    ],
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
