import type { ReactNode } from 'react';

interface Props {
  icon: ReactNode;
  title: string;
  description: string;
  role?: 'alert' | 'status';
  children: ReactNode;
}

export const FacilitiesMessage = ({ icon, title, description, role = 'status', children }: Props) => (
  <div className='mt-4 flex flex-col items-center rounded-card bg-background px-4 py-5 text-center text-sm'>
    <div role={role}>
      <div aria-hidden='true' className='mb-2 flex justify-center'>
        {icon}
      </div>
      <p className='font-semibold text-text-primary'>{title}</p>
      <p className='mt-1 break-keep text-caption text-text-secondary'>{description}</p>
    </div>
    {children}
  </div>
);
