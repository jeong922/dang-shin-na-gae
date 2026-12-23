import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, it, vi } from 'vitest';
import { ParkMapContainer } from './ParkMapContainer';
import { useNearbyFacilities } from '@/hooks/useNearbyFacilities';

vi.mock('./MapView', () => ({ MapView: () => null }));
vi.mock('../facilities/FacilitiesContent', () => ({
  FacilitiesContent: ({ onSelect }: { onSelect: (id: string) => void }) => (
    <button data-select onClick={() => onSelect('1')}>
      시설 선택
    </button>
  ),
}));
vi.mock('../ui/BottomSheet', () => ({
  BottomSheet: ({ open, children }: { open: boolean; children: ReactNode }) => (open ? children : null),
}));
vi.mock('./ParkDetailContent', () => ({
  ParkDetailContent: ({ facilitiesContent }: { facilitiesContent: ReactNode }) => facilitiesContent,
}));
vi.mock('@/hooks/usePark', () => ({ usePark: () => ({ park: { id: 1 } }) }));
vi.mock('@/utils/toParkMap', () => ({ toParkMap: () => ({ id: 1 }) }));
vi.mock('@/hooks/useSearchParks', () => ({ useSearchParks: () => ({ parks: [] }) }));
vi.mock('@/hooks/useNearbyFacilities', () => ({ useNearbyFacilities: vi.fn(() => ({ facilities: [] })) }));

it('시설 상세에서 뒤로가면 선택한 유형으로 목록을 다시 조회한다', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const container = document.createElement('div');
  const root = createRoot(container);
  const router = createMemoryRouter(
    [
      { path: '/', element: <ParkMapContainer /> },
      { path: '/facilities/:id', element: <div /> },
    ],
    { initialEntries: ['/?parkId=1&tab=facilities&facilityType=박물관'] },
  );
  const cafe = () => Array.from(container.querySelectorAll('button')).find((button) => button.textContent === '카페')!;
  try {
    await act(async () => root.render(<RouterProvider router={router} />));
    expect(useNearbyFacilities).toHaveBeenLastCalledWith(expect.objectContaining({ type: '박물관' }));
    await act(async () => cafe().click());
    expect(new URLSearchParams(router.state.location.search).get('facilityType')).toBe('cafe');
    await act(async () => container.querySelector<HTMLButtonElement>('[data-select]')!.click());
    await act(async () => {
      await router.navigate('/facilities/1');
    });
    await act(async () => {
      await router.navigate(-1);
    });
    expect(cafe().getAttribute('aria-pressed')).toBe('true');
    expect(useNearbyFacilities).toHaveBeenLastCalledWith(expect.objectContaining({ type: '카페', enabled: true }));
  } finally {
    await act(async () => root.unmount());
    router.dispose();
    vi.unstubAllGlobals();
  }
});
