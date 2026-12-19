"""Internal research dashboard. Public application: npm run dev."""
import json
from pathlib import Path
import streamlit as st

st.set_page_config(page_title="Property Atlas ? Research", layout="wide")
st.title("UAE Property Atlas ? research dashboard")
st.info("The public application is now the Next.js app. Run npm run dev, then open http://localhost:3000.")
st.warning("The original model is archived. Its area semantics and current-market accuracy are not verified, so this dashboard does not produce valuations.")
report=Path(__file__).parent / "reports" / "research_evaluation.json"
if report.exists():
    card=json.loads(report.read_text())
    st.subheader("Historical asking-price experiment")
    st.caption("Chronological evaluation with conservative address-group purging. Not approved for public serving.")
    st.json(card)
else:
    st.info("Run python -m backend.train --legacy data/raw/bayut_selling_properties.csv to generate research artifacts.")
