import { useFacility } from '@/hooks/useFacility';
import { FACILITY_ICONS } from '@/types/facility';
import { normalizeWebsiteUrl } from '@/utils/normalizeWebsiteUrl';
import { Clock, ExternalLink, MapPin, PawPrint } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { BackButton } from '../ui/BackButton';
import { Badge } from '../ui/Badge';
import { CardSection } from '../ui/CardSection';
import { EmptyState } from '../ui/empty/EmptyState';
import { ErrorState } from '../ui/error/ErrorState';
import { LoadingOverlay } from '../ui/loading/LoadingOverlay';
import { FacilityDetailInfo } from './FacilityDetailInfo';

export const FacilityDetail = () => {
  const { facilityId } = useParams();
  const navigate = useNavigate();

  const { facility, isLoading, error, isNotFound, canRetry, refetch } = useFacility({ id: facilityId });

  if (isNotFound) {
    return (
      <EmptyState
        title='시설을 찾을 수 없습니다.'
        description='주소가 올바르지 않거나 삭제된 시설입니다.'
        onAction={() => navigate(-1)}
      />
    );
  }

  if (isLoading) {
    return (
      <div className='relative min-h-100'>
        <LoadingOverlay title='시설 정보를 불러오는 중' />
      </div>
    );
  }

  if (error && !facility) {
    return (
      <ErrorState
        title='시설 정보를 불러오지 못했습니다.'
        description='잠시 후 다시 시도해주세요.'
        onRetry={
          canRetry
            ? () => {
                void refetch();
              }
            : undefined
        }
      />
    );
  }

  if (!facility) {
    return <EmptyState title='시설 정보가 없습니다.' onAction={() => navigate(-1)} />;
  }

  const address = facility.roadAddress?.trim() || facility.lotAddress?.trim();
  const websiteUrl = normalizeWebsiteUrl(facility.website);

  return (
    <main className='mx-auto max-w-5xl space-y-section px-page py-6 sm:py-8'>
      <BackButton />

      <section>
        <div className='flex items-start gap-3 sm:gap-4'>
          <img
            src={`/markers/${FACILITY_ICONS[facility.facilityType]}.png`}
            alt=''
            width={48}
            height={48}
            className='size-12 shrink-0'
          />
          <div className='min-w-0'>
            <h1 className='text-display font-semibold tracking-tight wrap-break-word'>{facility.name}</h1>
            <div className='mt-2'>
              <Badge className='bg-background text-text-secondary'>{facility.facilityType}</Badge>
            </div>
          </div>
        </div>
        <p className='mt-4 flex items-start gap-2 text-sm leading-7 text-text-muted'>
          <MapPin size={17} className='mt-1 shrink-0' aria-hidden='true' />
          {address ||
            [facility.city, facility.district, facility.neighborhood].filter(Boolean).join(' ') ||
            '주소 정보 없음'}
        </p>
      </section>

      <CardSection icon={<PawPrint size={20} aria-hidden='true' />} title='반려동물 이용 안내'>
        <FacilityDetailInfo
          items={[
            { label: '동반 가능 크기', value: facility.allowedPetSize },
            { label: '동반 시 유의사항', value: facility.petRestrictions },
            { label: '반려동물 전용 정보', value: facility.petExclusive },
            { label: '반려동물 추가 요금', value: facility.petExtraFee },
          ]}
        />
      </CardSection>

      <CardSection icon={<Clock size={20} aria-hidden='true' />} title='운영 및 이용 정보'>
        <FacilityDetailInfo
          items={[
            { label: '운영시간', value: facility.openingHours },
            { label: '휴무일', value: facility.closedDays },
            { label: '입장 및 이용 요금', value: facility.admissionFee },
            {
              label: '주차 정보',
              value:
                facility.parkingAvailable === 'Y'
                  ? '주차 가능'
                  : facility.parkingAvailable === 'N'
                    ? '주차 불가'
                    : '정보 없음',
            },
          ]}
        />
      </CardSection>

      <CardSection icon={<MapPin size={20} aria-hidden='true' />} title='위치 및 연락처'>
        <FacilityDetailInfo
          items={[
            { label: '도로명 주소', value: facility.roadAddress },
            { label: '지번 주소', value: facility.lotAddress },
            { label: '전화번호', value: facility.phone },
          ]}
        />
        {websiteUrl && (
          <div className='mt-5 flex justify-end'>
            <a
              href={websiteUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex min-h-11 items-center gap-2 rounded-button px-3 text-sm font-medium text-brand transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
            >
              홈페이지 방문
              <ExternalLink size={16} aria-hidden='true' />
              <span className='sr-only'>(새 창)</span>
            </a>
          </div>
        )}
        <p className='mt-6 rounded-card bg-background px-4 py-3 text-caption leading-relaxed text-text-muted'>
          운영시간과 반려동물 동반 정책은 변경될 수 있으니 방문 전 시설에 확인해주세요.
        </p>
      </CardSection>

      {facility.recordUpdatedAt && (
        <p className='text-caption text-text-muted'>자료 기준일 · {facility.recordUpdatedAt}</p>
      )}
    </main>
  );
};
