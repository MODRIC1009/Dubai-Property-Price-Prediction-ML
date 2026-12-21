from datetime import date
from types import SimpleNamespace

import numpy as np
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from backend.main import app, requests
from backend.rental_service import RentalModelService
from backend.schema import RENTAL_FEATURES, RentalValuationRequest
from backend.tests.test_pipeline import passing_card


BODY = dict(emirate='dubai', registeredArea='Area A', project='Project A',
            bedrooms=2, registeredAreaSqft=1000, contractType='new')


class FixedPipeline:
    named_steps = {'features': SimpleNamespace(named_transformers_={
        'categories': SimpleNamespace(categories_=[['Area A'], ['Project A', 'Other project']])})}

    def predict(self, rows):
        assert list(rows.columns) == RENTAL_FEATURES
        return np.array([np.log(50)])


def service(tmp_path):
    s = RentalModelService(tmp_path)
    s.card = passing_card()
    s.card.update(features=RENTAL_FEATURES, target='annual_contract_rent',
        model_version='test-fixture', data_through=date.today().isoformat(),
        population='dubai_residential_single_unit_flats_0_to_4_bedrooms',
        independent_evaluation={'approved': True, 'source_availability_verified': True, 'report_sha256': 'a'*64},
        segments={'Area A|2|0': {'approved': True, 'candidate_pass': True,
                  'area_min': 500, 'area_max': 1500, 'projects': ['Project A']}})
    s.bundle = {'pipeline': FixedPipeline(), 'features': RENTAL_FEATURES,
                'target': 'log_annual_rent_per_sqft', 'research_only': False,
                'conformal_radius': np.log(1.2)}
    return s


def test_rental_inverse_transform_and_interval(tmp_path):
    result = service(tmp_path).predict(RentalValuationRequest(**BODY))
    assert result['status'] == 'available'
    assert result['estimate'] == 50000
    assert result['lower'] == 41667
    assert result['upper'] == 60000


@pytest.mark.parametrize('change', [dict(project='unknown'), dict(project='Other project'),
                                  dict(registeredArea='marketing name'), dict(contractType='renewal'),
                                  dict(registeredAreaSqft=2000)])
def test_unsupported_inputs_never_produce_estimate(tmp_path, change):
    result = service(tmp_path).predict(RentalValuationRequest(**{**BODY, **change}))
    assert result['status'] == 'unavailable'
    assert 'estimate' not in result


def test_research_bundle_cannot_appear_ready_or_predict(tmp_path):
    s = service(tmp_path)
    s.bundle['research_only'] = True
    assert s.readiness()[0] is False
    assert 'estimate' not in s.predict(RentalValuationRequest(**BODY))


def test_independent_evidence_is_required(tmp_path):
    s = service(tmp_path)
    s.card['independent_evaluation']['source_availability_verified'] = False
    assert s.readiness()[0] is False


def test_invalid_radius_disables_model(tmp_path):
    s = service(tmp_path)
    s.bundle['conformal_radius'] = float('nan')
    assert 'estimate' not in s.predict(RentalValuationRequest(**BODY))
    assert s.readiness()[0] is False


@pytest.mark.parametrize('change', [dict(emirate='sharjah'), dict(bedrooms=1.5),
                                  dict(registeredAreaSqft=float('inf')), dict(bathrooms=2)])
def test_request_does_not_accept_untrained_features(change):
    with pytest.raises(ValidationError):
        RentalValuationRequest(**{**BODY, **change})


def test_public_rental_routes_are_disabled_by_default(monkeypatch):
    monkeypatch.delenv('ATLAS_ENABLE_RENTAL_VALUATION', raising=False)
    requests.clear()
    with TestClient(app) as client:
        assert client.get('/health').json()['rental_valuation_available'] is False
        assert client.get('/v1/rental-model-card').json()['status'] == 'unavailable'
        response = client.post('/v1/rental-valuation', json=BODY)
        assert response.status_code == 200
        assert response.json()['status'] == 'unavailable'
        assert 'estimate' not in response.json()
        assert client.post('/v1/rental-valuation', json={**BODY, 'bedrooms': 1.5}).status_code == 422
