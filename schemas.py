from pydantic import BaseModel
from typing import Optional, List
import datetime

# ----------------- User Schemas -----------------
class UserBase(BaseModel):
    email: str
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# ----------------- Tuning Schemas -----------------
class TuningResult(BaseModel):
    note: str
    frequency: float
    target_frequency: float
    cents: float
    in_tune: bool
    direction: str
    confidence: float
    clarity: float

# ----------------- Token Schemas -----------------
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# ----------------- Lesson Schemas -----------------
class LessonBase(BaseModel):
    title: str
    description: Optional[str] = None
    content: str

class LessonCreate(LessonBase):
    pass

class Lesson(LessonBase):
    id: int
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# ----------------- Song Schemas -----------------
class SongBase(BaseModel):
    title: str
    artist: str
    genre: Optional[str] = None
    difficulty: Optional[str] = None

class SongCreate(SongBase):
    pass

class Song(SongBase):
    id: int
    created_at: datetime.datetime

    class Config:
        from_attributes = True


# ----------------- UserProgress Schemas -----------------
class UserProgressBase(BaseModel):
    completed: bool = False
    progress_percentage: float = 0.0
    lesson_id: Optional[int] = None
    song_id: Optional[int] = None

class UserProgressCreate(UserProgressBase):
    pass

class UserProgress(UserProgressBase):
    id: int
    user_id: int
    last_updated: datetime.datetime

    class Config:
        from_attributes = True
