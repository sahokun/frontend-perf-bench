'use client';

import Link from 'next/link';
import { App } from '../App';

export default function HomePage() {
  return (
    <>
      <nav className="page-nav" aria-label="メニュー"><Link href="/reports">週次レポート</Link></nav>
      <App />
    </>
  );
}
