export interface ArticleTableProps {
  caption?: string;
  headers: readonly string[];
  rows: readonly (readonly string[])[];
}

export function ArticleTable({ caption, headers, rows }: ArticleTableProps) {
  if (headers.length === 0 || rows.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#C9A45C]/35 bg-[linear-gradient(148deg,rgba(255,254,250,0.9)_0%,rgba(249,245,233,0.78)_60%,rgba(232,243,236,0.7)_100%)] ring-1 ring-inset ring-white/85 shadow-[0_14px_32px_-14px_rgba(12,38,24,0.12),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl backdrop-saturate-150 dark:border-[#C9A45C]/25 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.84)_0%,rgba(11,22,17,0.76)_60%,rgba(7,26,18,0.84)_100%)] dark:ring-white/10">
      <table className="w-full min-w-[540px] border-collapse text-left text-[14px]">
        {caption && (
          <caption className="border-b border-[#C9A45C]/25 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-[0.14em] text-[#525954] dark:border-[#C9A45C]/20 dark:text-white/70">
            {caption}
          </caption>
        )}
        <thead>
          <tr className="bg-[#063D30] text-white dark:bg-[#0B4A38]">
            {headers.map((header, idx) => (
              <th
                key={idx}
                scope="col"
                className="px-4 py-3 font-sans text-[13px] font-semibold tracking-wide first:pl-5 last:pr-5"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#C9A45C]/25 dark:divide-white/10">
          {rows.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className="odd:bg-[#FCFBF7] even:bg-[#F5F2EA]/65 dark:odd:bg-[#0C120F] dark:even:bg-[#101814]"
            >
              {row.map((cell, cellIdx) => (
                <td
                  key={cellIdx}
                  className={
                    cellIdx === 0
                      ? 'px-4 py-3.5 pl-5 font-semibold text-[#171717] dark:text-[#F5F5F2]'
                      : 'px-4 py-3.5 text-[#2A302C] last:pr-5 dark:text-white/85'
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
