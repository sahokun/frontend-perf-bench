import Link from 'next/link';
import { reportRegions, reportWeeks } from '../../reports';

export default function ReportsPage() {
  return (
    <main>
      <Link href="/">ダッシュボード</Link>
      <h1>週次レポート</h1>
      <table>
        <thead><tr><th scope="col">週の開始日</th><th scope="col">地域別レポート</th></tr></thead>
        <tbody>
          {reportWeeks.map((week) => (
            <tr key={week.number}>
              <th scope="row"><time dateTime={week.start}>{week.start}</time></th>
              <td>
                <ul className="report-links">
                  {reportRegions.map((region) => (
                    <li key={region.slug}>
                      <Link prefetch={false} href={`/reports/${week.number}/${region.slug}`}>
                        {region.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
