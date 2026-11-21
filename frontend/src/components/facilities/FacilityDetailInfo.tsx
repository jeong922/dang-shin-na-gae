interface Props {
  items: { label: string; value: string | null }[];
}

export const FacilityDetailInfo = ({ items }: Props) => {
  return (
    <dl className='divide-y divide-border text-sm leading-7'>
      {items.map(({ label, value }) => (
        <div
          key={label}
          className='grid grid-cols-1 gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4'
        >
          <dt className='text-text-secondary'>{label}</dt>
          <dd className='min-w-0 whitespace-pre-line wrap-break-word text-text-primary'>
            {value?.trim() || '정보 없음'}
          </dd>
        </div>
      ))}
    </dl>
  );
};
