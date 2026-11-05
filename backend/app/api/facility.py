from uuid import UUID

from fastapi import APIRouter, HTTPException

from app.schemas.facility import FacilityDetailResponse
from app.services.facilities import get_facility

router = APIRouter(
    prefix="/facilities",
    tags=["시설"],
)


@router.get(
    "/{facility_id}",
    summary="시설 상세 조회",
    description="""
시설 ID를 기준으로 특정 시설의 상세 정보를 조회합니다.

위치, 연락처, 운영시간, 이용료와 반려동물 이용 조건을 제공합니다.
""",
    response_model=FacilityDetailResponse,
)
def read_facility_detail(facility_id: UUID):
    result = get_facility(facility_id)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="시설을 찾을 수 없습니다.",
        )

    return result
