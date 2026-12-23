import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FacilitiesContent } from './FacilitiesContent';

const container = document.createElement('div');
let root: ReturnType<typeof createRoot>;
const props = {
  facilities: [],
  facilityType: '' as const,
  selectedId: null,
  onSelect: vi.fn(),
  onClearFilter: vi.fn(),
  onFindPark: vi.fn(),
  onRetry: vi.fn(),
  error: null,
  isLoading: false,
};

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('로딩 중에는 결과 없음 안내 대신 스켈레톤과 상태 메시지를 표시한다', async () => {
  await act(async () => root.render(<FacilitiesContent {...props} isLoading />));
  expect(container.querySelector('[role="status"]')?.textContent).toContain('찾고 있어요');
  expect(container.querySelector('[aria-hidden="true"]')?.childElementCount).toBe(3);
  expect(container.querySelector('button')).toBeNull();
});

it('조회 실패 시 필터를 유지하고 다시 시도한다', async () => {
  await act(async () => root.render(<FacilitiesContent {...props} facilityType='카페' error={new Error()} />));
  expect(container.querySelector('[role="alert"]')).toBeTruthy();
  container.querySelector('button')!.click();
  expect(props.onRetry).toHaveBeenCalledOnce();
  expect(props.onClearFilter).not.toHaveBeenCalled();
});

it('결과가 없으면 필터 적용 여부에 따라 전체 시설 또는 다른 공원을 안내한다', async () => {
  await act(async () => root.render(<FacilitiesContent {...props} facilityType='박물관' />));
  expect(container.querySelector('[role="status"]')?.textContent).toContain('박물관');
  container.querySelector('button')!.click();
  expect(props.onClearFilter).toHaveBeenCalledOnce();
  await act(async () => root.render(<FacilitiesContent {...props} />));
  expect(container.textContent).toContain('1km');
  container.querySelector('button')!.click();
  expect(props.onFindPark).toHaveBeenCalledOnce();
});
