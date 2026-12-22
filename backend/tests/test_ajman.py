from datetime import date
import pytest
from scripts.publish_ajman import snapshot


def row(**changes):
    return dict(project_name_english='Tower', project_name_arabic='برج', sector_english='Centre', sector_arabic='مركز',
        district_english='District', district_arabic='منطقة', unit_type_english='Apartment', unit_type_arabic='شقة',
        rooms_count='2', year=2026, quarter=2, sales_count=2, total_sales_values_in_aed=1000000,
        max_sales_values_in_aed=600000, **changes)


def run(rows):
    meta={'metas': {'default': {'license': 'CC BY 4.0', 'publisher': 'Department of Land and Real Estate Regulation',
          'records_count': len(rows), 'data_processed': '2026-08-21T00:00:00Z'}}}
    return snapshot(rows, meta, date(2026,12,22))


def test_weighted_mean_uses_sales_counts():
    second={**row(), 'project_name_english':'Other', 'sales_count':1, 'total_sales_values_in_aed':1000000, 'max_sales_values_in_aed':1000000}
    result=run([row(),second])['rows'][0]
    assert result['sales']==3
    assert result['meanValue']==666666.67


def test_ambiguous_groups_are_excluded_not_silently_added():
    other={**row(),'project_name_english':'Other'}
    result=run([row(),row(),other])
    assert result['ambiguousRowsExcluded']==2
    assert result['rows'][0]['sales']==2


def test_swapped_labels_use_existing_translation():
    result=run([{**row(),'district_english':'منطقة','district_arabic':'District'}])
    assert result['rows'][0]['district']=='District'
    assert result['swappedLanguageRows']==1


@pytest.mark.parametrize('changes',[{'sales_count':1.5},{'quarter':5},{'year':2027},
    {'total_sales_values_in_aed':float('nan')},{'max_sales_values_in_aed':1000001}])
def test_invalid_source_values_fail(changes):
    with pytest.raises(ValueError):run([{**row(),**changes}])


def test_missing_quarter_is_not_imputed_as_zero():
    rows=[{**row(),'quarter':1},{**row(),'quarter':3}]
    result=run(rows)
    assert result['missingPeriods']==['2026-Q2']
    assert len(result['rows'])==2
