# Genealogy Schema Design for 1866-Treaty Lineage Verification

**Purpose**: Auditable, primary-source-driven tracking of descent from the specific classes of people covered by the 1866 treaties (Cherokee Art. 9, Creek Art. 2, Seminole Art. 2, and the conditional Choctaw/Chickasaw Art. 3). Supports pattern recognition, cross-role combination, and continuous improvement.

## Core Principles
- Only documented primary sources (Dawes Final Rolls, enrollment cards, Wallace Roll, Kern-Clifton Roll, contemporary censuses, vital records) establish eligibility.
- Every claim must chain to a person who was a resident of the relevant nation at the treaty-relevant time (or returned within the stated window) and appears on an authenticated Freedmen category.
- Blood quantum is recorded when present but is not required by the 1866 treaty language itself.
- Schema is versioned and designed for self-improvement: new source discoveries update verification status and pattern tags.

## Entity Model (Simplified)

### Person
| Field | Type | Notes |
|-------|------|-------|
| person_id | UUID | Internal |
| full_name | string | As recorded + normalized |
| birth_year_est | integer | From age on roll or other source |
| sex | enum | M/F/U |
| tribe | enum | Cherokee, Choctaw, Chickasaw, Creek, Seminole |
| enrollment_category | enum | F, FM, FNB, etc. |
| dawes_roll_number | string | |
| census_card_number | string | Links to enrollment card |
| blood_degree | string | Usually blank for Freedmen |
| slave_of / fathers_owner / mothers_owner | string | From enrollment cards |
| earlier_roll_refs | array | Wallace, Kern-Clifton, 1880, etc. |
| verification_status | enum | Unverified, Partial, Verified, Rejected |
| source_citations | array | NARA identifiers, microfilm, page |

### Relationship
| Field | Type | Notes |
|-------|------|-------|
| relationship_id | UUID | |
| parent_id | UUID | |
| child_id | UUID | |
| relationship_type | enum | Biological, Adopted, etc. |
| source_citations | array | |
| confidence | enum | High / Medium / Low |

### Verification Chain
- Links a living claimant backward through documented relationships to one or more 1866-eligible ancestors.
- Stores intermediate source records and any gaps.

## Pattern Recognition Hooks
- **Eligibility bottleneck**: High volume of Partial status → signals need for targeted archival pulls.
- **Tribal variance**: Cherokee/Creek chains succeed more often than Choctaw/Chickasaw → feeds Law Counsel weighting.
- **Source density**: Clusters around certain districts or owners → informs Outreach and Benefits prioritization.
- **Cross-role feed**: Verified chains become the only input to Economic Empowerment pilots and Benefits matrices.

## Self-Improvement Loop
1. Weekly signal: new verified counts, gap types, source discoveries.
2. Quarterly schema review: add fields if new record series prove useful; retire unused ones.
3. Combined output: Genealogy + Law + Benefits produce updated eligibility matrix; Treasurer and Economic use only Verified subset.

## Implementation Notes
- Prefer relational or document store that preserves original source text alongside normalized fields.
- All status changes are logged with user and citation.
- Public-facing reports never expand beyond the verified, treaty-tied pool.

This schema is the operational core of the Genealogical Research Director role and the primary data feed for the skeletal framework.