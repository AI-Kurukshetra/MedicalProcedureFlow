# API Overview

Covered data models:
- Users
- Patients
- Procedures
- Templates
- Organizations
- Specialties
- Equipment
- Medications
- Images
- Reports
- Consents
- Billing_Codes
- Quality_Metrics
- Compliance_Records
- Audit_Logs
- Schedules
- Staff_Assignments
- Device_Data
- Research_Data
- Notifications

Route groups:
- `/api/auth/register`
- `/api/auth/session`
- `/api/auth/logout`
- `/api/users`
- `/api/patients`
- `/api/procedures`
- `/api/procedures/[id]`
- `/api/procedures/[id]/images`
- `/api/templates`
- `/api/reports`
- `/api/reports/[id]`
- `/api/images`
- `/api/integrations`
- `/api/analytics`
- `/api/analytics/dashboard`
- `/api/compliance`
- `/api/billing`
- `/api/billing/suggest`
- `/api/scheduling`
- `/api/notifications`
- `/api/admin`

Supporting integration/AI endpoints:
- `/api/voice`
- `/api/ai/insights`
- `/api/webhooks/hl7`

Notes:
- Most organization data is scoped through the authenticated user’s `org_id`.
- If Supabase env/session is not available, some routes return safe empty or mock-backed responses so the app remains usable during setup.
