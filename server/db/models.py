# 표의 모양의 source of truth. 고친 뒤에는 make migration name=...으로 다음 migration을 만듭니다.
# 이름: 표와 칸은 snake_case. 시각의 값은 데이터베이스가 아니라 clock.py에서 옵니다.
from datetime import datetime
from uuid import UUID

from sqlalchemy import DateTime, ForeignKey, UniqueConstraint, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    """모든 표의 바탕. 시각은 어디서나 timestamptz입니다."""

    type_annotation_map = {datetime: DateTime(timezone=True)}


class Genre(Base):
    __tablename__ = "genres"
    # 같은 부모 아래에 같은 이름을 둘 수 없습니다. 부모가 없는 큰 장르끼리도 같습니다.
    __table_args__ = (
        UniqueConstraint("parent_id", "name", name="genres_parent_id_name_unique", postgresql_nulls_not_distinct=True),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True, server_default=text("gen_random_uuid()"))
    name: Mapped[str]
    # 비어 있으면 큰 장르, 있으면 그 큰 장르의 세부 장르입니다.
    parent_id: Mapped[UUID | None] = mapped_column(ForeignKey("genres.id"))
    created_at: Mapped[datetime]
