import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ordersForReport, reportRegions, reportWeeks, yen } from '../../../../reports';

export const dynamicParams = false;

export function generateStaticParams() {
  return reportWeeks.flatMap((week) => reportRegions.map((region) => ({
    week: String(week.number),
    region: region.slug,
  })));
}

export default async function WeeklyReportPage({
  params,
}: {
  params: Promise<{ week: string; region: string }>;
}) {
  const { week, region } = await params;
  const weekInfo = reportWeeks.find((entry) => String(entry.number) === week);
  const regionInfo = reportRegions.find((entry) => entry.slug === region);
  if (!weekInfo || !regionInfo) notFound();

  const orders = ordersForReport(weekInfo.number, region);
  const total = orders.reduce((sum, order) => sum + order.total, 0);
  return (
    <main>
      <Link href="/reports">週次レポート一覧</Link>
      <h1>{regionInfo.name}の週次レポート</h1>
      <p><time dateTime={weekInfo.start}>{weekInfo.start}</time>の週</p>
      <dl>
        <dt>注文数</dt><dd>{orders.length}件</dd>
        <dt>合計売上</dt><dd>{yen.format(total)}</dd>
      </dl>
      <table>
        <thead><tr><th>注文番号</th><th>日</th><th>品数</th><th>売上</th></tr></thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.code}>
              <th scope="row">{order.code}</th>
              <td>{order.day}日目</td><td>{order.items}</td><td>{yen.format(order.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
