export interface ArticleListItem {
  text: string;
  children?: readonly string[];
}

export interface ArticleListProps {
  ordered?: boolean;
  items: readonly ArticleListItem[];
}

export function ArticleList({ ordered = false, items }: ArticleListProps) {
  if (items.length === 0) return null;

  const ListTag = ordered ? 'ol' : 'ul';

  return (
    <ListTag
      className={
        ordered
          ? 'list-decimal space-y-2.5 pl-5 text-[15.5px] leading-[1.7] text-[#2A302C] marker:font-semibold marker:text-[#063D30] dark:text-white/85 dark:marker:text-[#6EE7A8] sm:text-[16px]'
          : 'list-disc space-y-2.5 pl-5 text-[15.5px] leading-[1.7] text-[#2A302C] marker:text-[#146736] dark:text-white/85 dark:marker:text-[#6EE7A8] sm:text-[16px]'
      }
    >
      {items.map((item, idx) => (
        <li key={idx}>
          <span>{item.text}</span>
          {item.children && item.children.length > 0 && (
            <ul className="mt-2 list-[circle] space-y-1.5 pl-5 text-[14.5px] text-[#4E534F] marker:text-[#C9A45C] dark:text-white/75">
              {item.children.map((sub, subIdx) => (
                <li key={subIdx}>{sub}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ListTag>
  );
}
