from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from app.schemas.facility import FacilityListResponse, FacilityType
from app.services.facilities import get_facilities

router = APIRouter(
    prefix="/facilities",
    tags=["시설"],
)


@router.get(
    "",
    summary="공원 주변 시설 거리순 목록 조회",
    description="""
공원 주변 시설을 직선거리순으로 조회합니다.

같은 거리의 시설은 시설 ID순으로 정렬하며,
페이지 번호와 페이지 크기를 이용한 페이지네이션을 지원합니다.
탐색 반경이나 카테고리를 변경하면 첫 페이지부터 다시 조회해야 합니다.
""",
    response_model=FacilityListResponse,
)
def read_facilities(
    park_id: Annotated[
        int,
        Query(
            description="주변 시설 탐색의 기준이 되는 공원 ID",
        ),
    ],
    radius_meters: Annotated[
        float,
        Query(
            gt=0,
            le=10000,
            allow_inf_nan=False,
            description="공원 좌표 기준 탐색 반경(m)",
        ),
    ] = 1000,
    facility_type: Annotated[
        list[FacilityType] | None,
        Query(
            description="시설 세부 카테고리(여러 값 선택 가능)",
        ),
    ] = None,
    page: Annotated[
        int,
        Query(
            ge=1,
            description="조회할 페이지 번호",
        ),
    ] = 1,
    page_size: Annotated[
        int,
        Query(
            ge=1,
            le=100,
            description="페이지당 시설 수",
        ),
    ] = 20,
):
    result = get_facilities(
        park_id=park_id,
        radius_meters=radius_meters,
        facility_type=facility_type,
        page=page,
        page_size=page_size,
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="공원을 찾을 수 없습니다.",
        )

    return result
