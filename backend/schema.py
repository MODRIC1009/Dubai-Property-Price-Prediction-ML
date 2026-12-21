from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class ValuationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    emirate: Literal["dubai", "abu-dhabi", "sharjah", "ajman", "ras-al-khaimah", "fujairah", "umm-al-quwain"]
    community: str = Field(min_length=1, max_length=120)
    propertyType: Literal["Apartment", "Villa", "Townhouse", "Penthouse"]
    bedrooms: int = Field(ge=0, le=12)
    bathrooms: int = Field(ge=1, le=15)
    areaSqft: float = Field(ge=100, le=50000)
    purpose: Literal["sale", "rent"]
    askingPrice: float | None = Field(default=None, gt=0, le=1e9)


NUMERIC = ["bedrooms", "bathrooms", "area_sqft"]
CATEGORICAL = ["emirate", "community", "property_type"]
FEATURES = NUMERIC + CATEGORICAL
RENTAL_FEATURES = ['log_area', 'bedrooms', 'renewal', 'area', 'project']


class RentalValuationRequest(BaseModel):
    """Registry flat inputs; never infer cadastral area from a marketing name."""
    model_config = ConfigDict(extra='forbid', allow_inf_nan=False, str_strip_whitespace=True)
    emirate: Literal['dubai']
    registeredArea: str = Field(min_length=1, max_length=140)
    project: str = Field(default='', max_length=200)
    bedrooms: int = Field(ge=0, le=4, strict=True)
    registeredAreaSqft: float = Field(ge=215, le=10764)
    contractType: Literal['new', 'renewal']

EMIRATES = {"Dubai": "dubai", "Abu Dhabi": "abu-dhabi", "Al Ain": "abu-dhabi", "Sharjah": "sharjah", "Ajman": "ajman", "Ras Al Khaimah": "ras-al-khaimah", "Fujairah": "fujairah", "Umm Al Quwain": "umm-al-quwain"}
