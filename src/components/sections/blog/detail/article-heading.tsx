export interface ArticleHeadingProps {
  id?: string;
  level: 2 | 3 | 4;
  text: string;
}

export function ArticleHeading({ id, level, text }: ArticleHeadingProps) {
  if (level === 2) {
    return (
      <h2
        id={id}
        className="scroll-mt-28 pt-4 font-serif text-[24px] font-bold leading-[1.24] tracking-tight text-[#171717] dark:text-[#F5F5F2] sm:text-[28px]"
      >
        {text}
      </h2>
    );
  }

  if (level === 3) {
    return (
      <h3
        id={id}
        className="scroll-mt-28 pt-2 font-serif text-[19px] font-bold leading-[1.3] text-[#063D30] dark:text-[#6EE7A8] sm:text-[21px]"
      >
        {text}
      </h3>
    );
  }

  return (
    <h4
      id={id}
      className="scroll-mt-28 pt-1 font-sans text-[16px] font-bold leading-snug text-[#171717] dark:text-[#F5F5F2]"
    >
      {text}
    </h4>
  );
}
