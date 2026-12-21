"""Separate registry-rental feature contract with explicit release evidence.

The checked-in research artifact remains ineligible. No metadata or approval is
inferred from its retrospective results or from user-supplied request fields.
"""
import numpy as np
import pandas as pd

from backend.schema import RENTAL_FEATURES
from backend.service import ModelService, release_errors, unavailable


class RentalModelService(ModelService):
    def readiness(self):
        ready, errors = super().readiness()
        if not ready:
            return ready, errors
        if (not isinstance(self.bundle, dict) or self.bundle.get('research_only') is not False
                or self.bundle.get('features') != RENTAL_FEATURES
                or self.bundle.get('target') != 'log_annual_rent_per_sqft'):
            return False, ['Rental artifact is research-only or has an incompatible contract']
        return True, []

    def release_errors(self):
        errors = release_errors(self.card, features=RENTAL_FEATURES)
        if self.card.get('target') != 'annual_contract_rent':
            errors.append('Rental artifact target mismatch')
        if self.card.get('population') != 'dubai_residential_single_unit_flats_0_to_4_bedrooms':
            errors.append('Rental population contract not verified')
        evidence = self.card.get('independent_evaluation', {})
        if (not isinstance(evidence, dict) or evidence.get('approved') is not True
                or evidence.get('source_availability_verified') is not True
                or not evidence.get('report_sha256')):
            errors.append('Independent rental evaluation and source availability not verified')
        return errors

    def _predict(self, request):
        if self.bundle.get('research_only') is not False:
            return unavailable('The research artifact is not approved for production use.')
        if (self.bundle.get('features') != RENTAL_FEATURES
                or self.bundle.get('target') != 'log_annual_rent_per_sqft'):
            raise ValueError('Rental artifact feature or target mismatch')
        renewal = int(request.contractType == 'renewal')
        key = f'{request.registeredArea}|{request.bedrooms}|{renewal}'
        segment = self.card['segments'].get(key)
        if not segment or segment.get('approved') is not True or segment.get('candidate_pass') is not True:
            return unavailable('This rental segment lacks independent serving approval.')
        if not segment['area_min'] <= request.registeredAreaSqft <= segment['area_max']:
            return unavailable('The registered size is outside the validated segment range.')
        # Exact categories only: no fuzzy community mapping or unknown-project fallback.
        known = self.bundle['pipeline'].named_steps['features'].named_transformers_['categories'].categories_
        if request.registeredArea not in known[0] or request.project not in known[1]:
            return unavailable('This registered area or project is outside model coverage.')
        # A project appearing somewhere in training is not evidence for every area.
        if request.project not in segment.get('projects', []):
            return unavailable('This project and registered-area combination is not validated.')
        row = pd.DataFrame([{'log_area': np.log(request.registeredAreaSqft),
            'bedrooms': request.bedrooms, 'renewal': renewal,
            'area': request.registeredArea, 'project': request.project}])
        log_rate = float(self.bundle['pipeline'].predict(row[RENTAL_FEATURES])[0])
        radius = float(self.bundle['conformal_radius'])
        if not np.isfinite(radius) or radius < 0:
            raise ValueError('Invalid conformal radius')
        # Training target is log(rent / sqft), NOT log1p(total rent).
        logs = log_rate + np.log(request.registeredAreaSqft)
        estimate, lower, upper = np.exp([logs, logs-radius, logs+radius])
        if not np.isfinite([estimate, lower, upper]).all() or not 0 < lower <= estimate <= upper:
            raise ValueError('Invalid rental estimate')
        return {'status': 'available', 'estimate': round(float(estimate)),
                'lower': round(float(lower)), 'upper': round(float(upper)),
                'currency': 'AED', 'period': 'annual', 'target': 'annual_contract_rent',
                'modelVersion': self.card['model_version'], 'dataThrough': self.card['data_through'],
                'coverage': .9, 'message': 'Registered-contract rent estimate, not an asking rent or official valuation.'}
