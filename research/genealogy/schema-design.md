# Genealogy Schema Design for 1866-Treaty Lineage Verification

**Purpose**: Auditable, primary-source-driven tracking of descent from the specific classes of people covered by the 1866 treaties (Cherokee Art. 9, Creek Art. 2, Seminole Art. 2, and the conditional Choctaw/Chickasaw Art. 3). Supports pattern recognition, cross-role combination, and continuous improvement.

## Core Principles
- Only documented primary sources (Dawes Final Rolls, enrollment/census cards, Wallace Roll, Kern-Clifton Roll, contemporary censuses, vital records) establish eligibility.
- Every claim must chain to a person who was a resident of the relevant nation at the treaty-relevant time (or returned within the stated window) and appears on an authenticated Freedmen category.
- Blood quantum is recorded when present but is not required by the 1866 treaty language itself.
- Schema is versioned and designed for self-improvement: new source discoveries update verification status and pattern tags.

## Dawes Census Card Details (Primary Source Layer)

Census/enrollment cards (NARA M1186; Catalog series Enrollment Cards, 1898–1914) are the key family-group records. They are arranged by tribe → enrollment category → card type (Straight/approved, D/doubtful, R/rejected).

### Standard fields recorded for each person on a card
- Name
- Relationship to head of family group
- Age (typically ~1902)
- Sex
- Blood degree (usually blank/0 for Freedmen)
- Dawes Roll number (if enrolled)
- Census/field card number
- Tribe and enrollment category
- Parents’ names
- References to earlier tribal rolls
- Residence / post office
- Notations: births, deaths, marital changes, related cards, Commission actions

### Freedmen-specific fields (essential for treaty linkage)
Cards for Freedmen categories include additional columns:
- **Slave of** (the person who enslaved the applicant or family)
- **Father’s owner**
- **Mother’s owner**

These fields appear on the reverse or dedicated sections of many Freedmen cards and supply the strongest contemporary documentary bridge to the pre-1866 enslaved population of the Five Tribes. The reverse often also captures separate enrollment details for the father and mother.

Doubtful and Rejected cards contain the same core data and should be retained.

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
| census_card_number | string | Primary cross-reference |
| blood_degree | string | Usually blank for Freedmen |
| slave_of | string | From Freedmen card |
| fathers_owner | string | From Freedmen card |
| mothers_owner | string | From Freedmen card |
| earlier_roll_refs | array | Wallace, Kern-Clifton, 1880, etc. |
| residence | string | From card |
| verification_status | enum | Unverified, Partial, Verified, Rejected |
| source_citations | array | NARA identifiers, microfilm, card number |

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
- Stores intermediate source records (especially census card numbers and owner fields) and any gaps.

## Pattern Recognition Hooks
- **Eligibility bottleneck**: High volume of Partial status → signals need for targeted archival pulls of specific census cards.
- **Tribal variance**: Cherokee/Creek chains succeed more often than Choctaw/Chickasaw → feeds Law Counsel weighting.
- **Owner-field density**: Clusters around certain owners or districts → informs Outreach and Benefits prioritization.
- **Cross-role feed**: Verified chains (with owner and card citations) become the only input to Economic Empowerment pilots and Benefits matrices.

## Self-Improvement Loop
1. Weekly signal: new verified counts, gap types (missing owner fields, unreadable cards), source discoveries.
2. Quarterly schema review: add fields if new record series prove useful; retire unused ones.
3. Combined output: Genealogy + Law + Benefits produce updated eligibility matrix; Treasurer and Economic use only Verified subset.

## Implementation Notes
- Prefer relational or document store that preserves original source text (including reverse-side owner notations) alongside normalized fields.
- All status changes are logged with user and citation.
- Public-facing reports never expand beyond the verified, treaty-tied pool.
- Census card number is the primary join key between Final Rolls and detailed family data.

This schema is the operational core of the Genealogical Research Director role and the primary data feed for the skeletal framework.