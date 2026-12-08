import { useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { orders, regions, type Order } from './orders';

const yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });
const column = createColumnHelper<Order>();
const columns = [
  column.accessor('id', { header: '注文番号' }),
  column.accessor('day', { header: '日付', cell: ({ getValue }) => `12/${getValue()}` }),
  column.accessor('region', { header: '地域' }),
  column.accessor('total', { header: '売上', cell: ({ getValue }) => yen.format(getValue()) }),
];

export function App({ initialRegion = '' }: { initialRegion?: string }) {
  const [region, setRegion] = useState(initialRegion);
  const visibleOrders = region ? orders.filter((order) => order.region === region) : orders;
  const sales = Array.from({ length: 12 }, (_, index) => ({
    date: `12/${index + 1}`,
    total: visibleOrders
      .filter((order) => order.day === index + 1)
      .reduce((total, order) => total + order.total, 0),
  }));
  const table = useReactTable({
    data: visibleOrders,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <main>
      <header>
        <h1>注文ダッシュボード</h1>
        <label>
          地域 <select value={region} onChange={(event) => setRegion(event.target.value)}>
            <option value="">全地域</option>
            {regions.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </header>
      <section aria-labelledby="sales-heading">
        <h2 id="sales-heading">日別売上</h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={sales}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" />
            <YAxis width={70} tickFormatter={(amount) => yen.format(amount)} />
            <Tooltip formatter={(amount) => yen.format(Number(amount))} />
            <Bar dataKey="total" name="売上" fill="#1c7167" />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section aria-labelledby="orders-heading">
        <h2 id="orders-heading">注文一覧（{visibleOrders.length}件）</h2>
        <table>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sort = header.column.getIsSorted();
                  return (
                    <th key={header.id} scope="col" aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'}>
                      <button onClick={header.column.getToggleSortingHandler()}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {sort === 'asc' ? ' ↑' : sort === 'desc' ? ' ↓' : ''}
                      </button>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
