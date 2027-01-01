# 가짜 구글에 있는 사람들. 테스트는 이 계정으로 로그인합니다.
from hashlib import sha256

ACCOUNTS = {
    "admin@example.com": "운영자",
    "mina@example.com": "미나",
    "joon@example.com": "준",
}

type Profile = dict[str, str | bool]


def subject_of(email: str) -> str:
    """구글의 sub는 한 사람에게 평생 같은 숫자입니다. 여기서는 이메일로 만들어서 다시 켜도 같습니다."""
    return str(int(sha256(email.encode()).hexdigest()[:16], 16))


def profile_of(email: str) -> Profile:
    name = ACCOUNTS.get(email, email.partition("@")[0])
    return {"sub": subject_of(email), "email": email, "email_verified": True, "name": name}
