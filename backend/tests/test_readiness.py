from datetime import date
from fastapi.testclient import TestClient
from backend.main import app, requests
from backend.schema import ValuationRequest
from backend.service import ModelService
from backend.tests.test_pipeline import passing_card


def test_health_and_card_reject_expired_loaded_model(tmp_path):
    requests.clear()
    with TestClient(app) as client:
        service = ModelService(tmp_path)
        service.card = passing_card()
        service.card['data_through'] = '2020-01-01'
        service.bundle = {'pipeline': object()}
        app.state.model = service
        assert client.get('/health').json()['valuation_available'] is False
        card = client.get('/v1/model-card').json()
        assert card['status'] == 'unavailable'
        assert any('180 days' in e for e in card['release_blockers'])


def test_inference_failure_disables_artifact_without_returning_price(tmp_path):
    class BrokenPipeline:
        def predict(self, rows):
            raise RuntimeError('Injected test failure')

    service = ModelService(tmp_path)
    service.card = passing_card()
    service.card['data_through'] = date.today().isoformat()
    service.card['segments'] = {'dubai|dubai-marina|Apartment|2': {
        'approved': True, 'candidate_pass': True, 'area_min': 500, 'area_max': 2000,
        'bathrooms_min': 1, 'bathrooms_max': 4,
    }}
    service.bundle = {'pipeline': BrokenPipeline()}
    request = ValuationRequest(emirate='dubai', community='dubai-marina', propertyType='Apartment',
                               bedrooms=2, bathrooms=2, areaSqft=1200, purpose='sale')
    result = service.predict(request)
    assert result['status'] == 'unavailable'
    assert 'estimate' not in result
    assert service.readiness()[0] is False
    assert 'inference failed' in service.readiness()[1][0]


def test_malformed_card_is_unavailable(tmp_path):
    service = ModelService(tmp_path)
    service.card = {'source': 'invalid'}
    service.bundle = {'pipeline': object()}
    assert service.readiness()[0] is False
