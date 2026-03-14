-- ============================================================
--  ProcedureFlow — Realistic Synthetic Seed Data v3
--  India context | GI + Pulmonology + Cardiology | Medium volume
--  All UUIDs are proper random v4 — no repeating patterns
--  Run AFTER supabase/schema.sql
-- ============================================================

-- ── 1. ORGANIZATIONS ────────────────────────────────────────
INSERT INTO organizations (id, name, type, settings) VALUES
(
  '6b4233ed-0d17-461d-b369-57a2ace13803',
  'Multispeciality hospital',
  'hospital',
  '{"timezone":"Asia/Kolkata","city":"Ahmedabad","state":"Gujarat","beds":450,"accreditation":"NABH","contact":"+91-79-6630-0000"}'
),
(
  '3ded5b55-df2e-4f36-9447-4281d6b9c51c',
  'Fortis Hiranandani Hospital',
  'hospital',
  '{"timezone":"Asia/Kolkata","city":"Mumbai","state":"Maharashtra","beds":310,"accreditation":"JCI","contact":"+91-22-6245-0000"}'
)
ON CONFLICT (id) DO NOTHING;

-- ── 2. SPECIALTIES ──────────────────────────────────────────
INSERT INTO specialties (id, org_id, name, code, description) VALUES
('4bdfa8ab-e4ea-4232-8271-bbbeef8dbb9b',   '6b4233ed-0d17-461d-b369-57a2ace13803', 'Gastroenterology', 'GI',   'Endoscopy, colonoscopy and hepatology workflows'),
('abfe5b77-e189-493e-a033-72db291cb004', '6b4233ed-0d17-461d-b369-57a2ace13803', 'Pulmonology',      'PULM', 'Bronchoscopy, EBUS and respiratory workflows'),
('b80dd167-94f3-4ecd-9410-0adf69687837', '6b4233ed-0d17-461d-b369-57a2ace13803', 'Cardiology',       'CARD', 'Cath lab, echo and electrophysiology workflows'),
('f08b21cd-785e-48ef-90ec-29f2fb7d7d4a',   '3ded5b55-df2e-4f36-9447-4281d6b9c51c', 'Gastroenterology', 'GI',   'GI endoscopy and hepatobiliary'),
('003c4ed7-892b-429d-a2e9-833681a4816d', '3ded5b55-df2e-4f36-9447-4281d6b9c51c', 'Cardiology',       'CARD', 'Interventional cardiology and EP lab')
ON CONFLICT (id) DO NOTHING;

-- ── 3. TEMPLATES ────────────────────────────────────────────
INSERT INTO templates (id, org_id, name, specialty, fields_json) VALUES
(
  'b626722f-3ee4-4250-8473-9b9034a1921b', '6b4233ed-0d17-461d-b369-57a2ace13803',
  'Colonoscopy Smart Template', 'Gastroenterology',
  '[
    {"name":"indication",      "type":"text",    "label":"Indication",            "required":true},
    {"name":"prep_quality",    "type":"select",  "label":"Bowel Prep Quality",    "options":["Excellent","Good","Fair","Poor"],"required":true},
    {"name":"cecum_reached",   "type":"select",  "label":"Cecum Reached",         "options":["Yes","No"],"required":true},
    {"name":"withdrawal_time", "type":"number",  "label":"Withdrawal Time (min)", "required":true},
    {"name":"polyps_found",    "type":"select",  "label":"Polyps Found",          "options":["None","1","2","3","4+"]},
    {"name":"findings",        "type":"textarea","label":"Detailed Findings",     "required":true},
    {"name":"interventions",   "type":"textarea","label":"Interventions Performed"},
    {"name":"complications",   "type":"select",  "label":"Complications",         "options":["None","Bleeding","Perforation","Vasovagal"]}
  ]'
),
(
  '9e8229a8-064b-4c52-937b-b9d79d38562f', '6b4233ed-0d17-461d-b369-57a2ace13803',
  'Upper GI Endoscopy Template', 'Gastroenterology',
  '[
    {"name":"indication",    "type":"text",    "label":"Indication",        "required":true},
    {"name":"route",         "type":"select",  "label":"Scope Route",       "options":["Oral","Nasal"]},
    {"name":"sedation",      "type":"text",    "label":"Sedation Used",     "required":true},
    {"name":"findings",      "type":"textarea","label":"Findings",          "required":true},
    {"name":"h_pylori_test", "type":"select",  "label":"H.Pylori CLO Test", "options":["Positive","Negative","Not tested"]},
    {"name":"biopsies",      "type":"textarea","label":"Biopsies Taken"},
    {"name":"complications", "type":"select",  "label":"Complications",     "options":["None","Bleeding","Perforation"]}
  ]'
),
(
  'c183820b-83ed-40c0-9fc6-86a922f012d8', '6b4233ed-0d17-461d-b369-57a2ace13803',
  'Flexible Bronchoscopy Template', 'Pulmonology',
  '[
    {"name":"indication",   "type":"text",    "label":"Indication",        "required":true},
    {"name":"route",        "type":"select",  "label":"Airway Route",      "options":["Nasal","Oral","ET tube","Tracheostomy"]},
    {"name":"sedation",     "type":"text",    "label":"Sedation Plan",     "required":true},
    {"name":"findings",     "type":"textarea","label":"Airway Findings",   "required":true},
    {"name":"specimens",    "type":"textarea","label":"Specimens Collected"},
    {"name":"lavage",       "type":"select",  "label":"BAL Performed",     "options":["Yes","No"]},
    {"name":"complications","type":"select",  "label":"Complications",     "options":["None","Desaturation","Bleeding","Bronchospasm"]}
  ]'
),
(
  'c2e270a8-7205-44a4-b7a5-4ce27bf0c841', '6b4233ed-0d17-461d-b369-57a2ace13803',
  'Diagnostic Catheterization Template', 'Cardiology',
  '[
    {"name":"indication",  "type":"text",    "label":"Indication",         "required":true},
    {"name":"access_site", "type":"select",  "label":"Access Site",        "options":["Right Radial","Left Radial","Right Femoral","Left Femoral"]},
    {"name":"hemodynamics","type":"textarea","label":"Hemodynamic Data",   "required":true},
    {"name":"coronaries",  "type":"textarea","label":"Coronary Findings",  "required":true},
    {"name":"intervention","type":"textarea","label":"Intervention Done"},
    {"name":"contrast_ml", "type":"number",  "label":"Contrast Volume (mL)"},
    {"name":"fluoro_min",  "type":"number",  "label":"Fluoroscopy Time (min)"},
    {"name":"disposition", "type":"text",    "label":"Disposition",        "required":true}
  ]'
),
(
  '582e94b5-e655-4c2c-a922-795798c9abaf', '6b4233ed-0d17-461d-b369-57a2ace13803',
  'ERCP Template', 'Gastroenterology',
  '[
    {"name":"indication",      "type":"text",    "label":"Indication",             "required":true},
    {"name":"fluoroscopy",     "type":"select",  "label":"Fluoroscopy Used",       "options":["Yes","No"]},
    {"name":"cannulation",     "type":"select",  "label":"CBD Cannulated",         "options":["Yes — native","Yes — pre-cut","No"]},
    {"name":"findings",        "type":"textarea","label":"Cholangiogram Findings", "required":true},
    {"name":"intervention",    "type":"textarea","label":"Intervention Done"},
    {"name":"stent_placed",    "type":"select",  "label":"Stent Placed",           "options":["Yes — plastic","Yes — SEMS","No"]},
    {"name":"stone_extracted", "type":"select",  "label":"Stone Extracted",        "options":["Yes","No","Partial"]},
    {"name":"complications",   "type":"select",  "label":"Complications",          "options":["None","Post-ERCP pancreatitis","Bleeding","Perforation","Cholangitis"]}
  ]'
)
ON CONFLICT (id) DO NOTHING;

-- ── 4. PATIENTS (45 total — 15 GI, 15 Pulm, 15 Cardiology) ─
INSERT INTO patients (id, org_id, mrn, full_name, dob, gender, address, phone, allergies)
SELECT
  v.id::uuid,
  v.org_id::uuid,
  v.mrn,
  v.full_name,
  v.dob::date,
  v.gender,
  v.address,
  v.phone,
  ARRAY(SELECT jsonb_array_elements_text(v.allergies_json::jsonb))
FROM (
VALUES
-- GI patients
('eb79711f-3795-4a27-9a83-ca1d56655d91','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10288','Suresh Mehta',        '1968-03-22','Male',  '14 Patel Nagar, Ahmedabad GJ 380009',      '+91-9825100101','["Penicillin"]'),
('515b82b3-c891-44df-89f9-5af079671b11','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10289','Kavita Sharma',       '1975-11-05','Female','8 Navrangpura, Ahmedabad GJ 380009',        '+91-9825100102','[]'),
('a6bf1d03-8dd7-453f-b6ae-91164b374507','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10290','Rajan Patel',         '1952-07-18','Male',  '22 Vastrapur, Ahmedabad GJ 380015',         '+91-9825100103','["NSAIDs","Sulfa"]'),
('5ddd29ed-e57f-4206-940f-c52ce1a5d2ff','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10291','Priya Chaudhary',     '1982-02-28','Female','6 Maninagar, Ahmedabad GJ 380008',          '+91-9825100104','[]'),
('d1d2f28a-8f77-4ed0-b917-cb1f88ffa888','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10292','Mohan Agarwal',       '1945-10-11','Male',  '29 Kalupur, Ahmedabad GJ 380001',           '+91-9825100105','["Codeine"]'),
('421b13df-0296-4fda-8c7b-434ef0cd04d7','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10293','Lata Verma',          '1978-12-23','Female','41 Prahlad Nagar, Ahmedabad GJ 380015',     '+91-9825100106','["Shellfish"]'),
('a25ba225-7e5b-4db3-827d-4e1d2fe07208','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10294','Dinesh Bhatt',        '1963-05-14','Male',  '77 Satellite Rd, Ahmedabad GJ 380015',      '+91-9825100107','[]'),
('c55849a6-26de-4c80-8a7a-650de81d0f61','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10295','Sunita Jain',         '1971-09-30','Female','3 Bodakdev, Ahmedabad GJ 380054',           '+91-9825100108','["Metronidazole"]'),
('b8caf07f-9485-4383-a18e-e170e741515d','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10296','Ramesh Trivedi',      '1955-04-07','Male',  '55 Bopal, Ahmedabad GJ 380058',             '+91-9825100109','[]'),
('8d3b5425-0185-479b-860b-3aec829496aa','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10297','Geeta Rana',          '1980-08-19','Female','18 Gota, Ahmedabad GJ 382481',              '+91-9825100110','["Aspirin"]'),
('e1c040ad-be3c-441a-9597-0c05e45c29fe','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10298','Vivek Kapoor',        '1960-01-25','Male',  '9 Chandkheda, Ahmedabad GJ 382424',         '+91-9825100111','[]'),
('1d058008-76aa-4ce8-9832-e2a8de0f5c2f','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10299','Meena Nair',          '1976-06-12','Female','62 Memnagar, Ahmedabad GJ 380052',          '+91-9825100112','["Erythromycin"]'),
('3e48bf4d-dc79-4a4c-a778-f28dc660536d','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10300','Harshad Shah',        '1948-11-03','Male',  '10 Ambawadi, Ahmedabad GJ 380006',          '+91-9825100113','[]'),
('a66d3755-cc1f-49fa-ac1c-d4278b8d94e3','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10301','Pooja Desai',         '1990-03-17','Female','34 SG Highway, Ahmedabad GJ 380060',        '+91-9825100114','["Latex"]'),
('ebd836dc-9146-41b0-9d29-e2fdb066a427','6b4233ed-0d17-461d-b369-57a2ace13803','GI-10302','Arvind Mishra',       '1958-07-29','Male',  '20 Thaltej, Ahmedabad GJ 380054',           '+91-9825100115','[]'),
-- Pulmonology patients
('86de8c08-a730-4fd6-a4e5-a74a9a5281ed','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22701','Nirmala Iyer',       '1961-09-30','Female','5 Satellite Rd, Ahmedabad GJ 380015',       '+91-9825100116','["Aspirin"]'),
('fdd4365b-f691-44c5-b7e7-b3d4a414329e','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22702','Deepak Joshi',       '1957-12-14','Male',  '37 Bopal, Ahmedabad GJ 380058',             '+91-9825100117','[]'),
('737b6e2f-29c6-4618-9797-dbac55eb42c0','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22703','Anita Desai',        '1970-04-02','Female','11 Gota, Ahmedabad GJ 382481',              '+91-9825100118','["Latex"]'),
('5afcec16-69a1-4095-8098-d31e99a3c5ba','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22704','Rekha Krishnan',     '1966-05-19','Female','72 Chandkheda, Ahmedabad GJ 382424',        '+91-9825100119','[]'),
('d11e6534-95b9-4c5b-8dbb-5e34045799d9','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22705','Santosh Yadav',      '1953-02-08','Male',  '15 Naranpura, Ahmedabad GJ 380013',         '+91-9825100120','["Sulfa"]'),
('07e31f3d-bdae-4d17-bd83-9c4fc53d4151','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22706','Champa Pillai',      '1964-10-22','Female','28 Vastral, Ahmedabad GJ 382418',           '+91-9825100121','[]'),
('287b134f-0c05-44ce-8944-ae3f2f3e990d','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22707','Mukesh Solanki',     '1948-08-15','Male',  '4 Nikol, Ahmedabad GJ 382350',              '+91-9825100122','["Morphine"]'),
('a7e1ba3c-d10a-4e7a-b3cb-e8028f9babf8','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22708','Bharati Pandya',     '1972-01-31','Female','19 Isanpur, Ahmedabad GJ 382443',           '+91-9825100123','[]'),
('81c667be-7ac7-44f3-9b2b-d9d66d4d2bc6','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22709','Nitin Trivedi',      '1959-06-27','Male',  '88 Odhav, Ahmedabad GJ 382415',             '+91-9825100124','["Penicillin"]'),
('d5e0ea0a-0e4e-441a-9bd5-e96cd26fc91c','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22710','Savita Mehta',       '1967-03-10','Female','6 Bapunagar, Ahmedabad GJ 380024',          '+91-9825100125','[]'),
('1202a7fc-849d-4b4a-92d5-87ab73da9d79','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22711','Rajesh Kulkarni',    '1974-11-18','Male',  '41 Gomtipur, Ahmedabad GJ 380021',          '+91-9825100126','[]'),
('2110630a-1ada-47aa-ae1d-ff7a461f1fe3','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22712','Pushpa Barot',       '1950-07-04','Female','7 Rakhial, Ahmedabad GJ 380023',            '+91-9825100127','["NSAIDs"]'),
('3882d273-5071-403b-9e71-9fde96f10ebf','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22713','Kalpesh Gandhi',     '1982-05-21','Male',  '33 Vatva, Ahmedabad GJ 382445',             '+91-9825100128','[]'),
('358e8160-98b8-4076-ad0f-ffc6458e4de7','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22714','Hansa Parikh',       '1956-09-13','Female','14 Amraiwadi, Ahmedabad GJ 380026',         '+91-9825100129','["Ibuprofen"]'),
('20451d64-c490-4424-b8fd-29b4f050ce29','6b4233ed-0d17-461d-b369-57a2ace13803','PUL-22715','Sudhir Bhavsar',     '1944-12-28','Male',  '52 Jivraj Park, Ahmedabad GJ 380051',       '+91-9825100130','[]'),
-- Cardiology patients
('7f3f007c-e19d-4b4e-898f-608cc1de9437','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33001','Vikram Nair',        '1963-08-25','Male',  '3 Bodakdev, Ahmedabad GJ 380054',           '+91-9825100131','[]'),
('59402a8a-467e-4081-8e84-68a245c5452e','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33002','Sunita Rao',         '1958-01-17','Female','19 Thaltej, Ahmedabad GJ 380054',           '+91-9825100132','["Iodine contrast"]'),
('95326ea3-84ac-4044-ade4-f6bd34fb78a0','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33003','Harish Gupta',       '1955-06-08','Male',  '45 SG Highway, Ahmedabad GJ 380060',        '+91-9825100133','["Warfarin sensitivity"]'),
('78f6f779-4d36-4a3a-8f63-6e65ce37ba23','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33004','Ajay Singh',         '1960-07-04','Male',  '15 Memnagar, Ahmedabad GJ 380052',          '+91-9825100134','["Morphine"]'),
('709bad1b-7921-4c2d-a9a3-f5a6efa98d65','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33005','Sanjay Kulkarni',    '1953-09-07','Male',  '88 Ambawadi, Ahmedabad GJ 380006',          '+91-9825100135','[]'),
('d92dfc1f-792e-45cb-8fc1-28508a9e51b2','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33006','Malti Rathore',      '1965-04-14','Female','26 Navrangpura, Ahmedabad GJ 380009',       '+91-9825100136','["Aspirin sensitivity"]'),
('f2e1ecd0-4aea-41f2-a1db-1390bb7c849b','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33007','Prakash Reddy',      '1957-11-20','Male',  '8 Paldi, Ahmedabad GJ 380007',              '+91-9825100137','[]'),
('02dc26e9-7b36-422a-97de-16a96ae2fabc','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33008','Usha Pillai',        '1970-02-09','Female','44 Ellis Bridge, Ahmedabad GJ 380006',      '+91-9825100138','["Latex"]'),
('2a04d908-719a-4477-89e5-d92c8b718c62','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33009','Ramakrishna Iyer',   '1950-10-16','Male',  '12 Shahibaug, Ahmedabad GJ 380004',         '+91-9825100139','[]'),
('8bd1dd60-0aa8-4505-8cb3-75b323d00278','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33010','Jyoti Sharma',       '1968-08-03','Female','30 Sabarmati, Ahmedabad GJ 380005',         '+91-9825100140','["Codeine"]'),
('5885a71c-2009-47aa-b0cd-b0cde45f6b8d','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33011','Naresh Agarwal',     '1962-03-28','Male',  '5 Kankaria, Ahmedabad GJ 380022',           '+91-9825100141','[]'),
('9580bad6-8f1f-45bb-86c7-f2137b666bb3','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33012','Sarla Mehta',        '1955-07-11','Female','67 Asarwa, Ahmedabad GJ 380016',            '+91-9825100142','["Sulfa"]'),
('7f874b47-f2fe-4e73-8537-1c644a924417','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33013','Dilip Pandya',       '1945-01-19','Male',  '23 Khadia, Ahmedabad GJ 380001',            '+91-9825100143','[]'),
('5256e8ad-7ad0-4a7a-973e-53238026c8d6','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33014','Bhavna Patel',       '1978-05-06','Female','11 Ranip, Ahmedabad GJ 382480',             '+91-9825100144','["Penicillin"]'),
('d20c010a-4bd7-483c-b667-fb1934c853cb','6b4233ed-0d17-461d-b369-57a2ace13803','CAR-33015','Mahendra Tiwari',    '1952-12-01','Male',  '38 Meghaninagar, Ahmedabad GJ 380016',      '+91-9825100145','[]')
) AS v(id, org_id, mrn, full_name, dob, gender, address, phone, allergies_json)
ON CONFLICT (id) DO NOTHING;

-- ── 5. SCHEDULES (45 total — 15 per specialty over 3 days) ──
INSERT INTO schedules (id, org_id, patient_id, procedure_name, room, scheduled_at, status) VALUES
-- GI today
('798a1e8f-c475-4f35-af3b-4ab5538e9b00','6b4233ed-0d17-461d-b369-57a2ace13803','eb79711f-3795-4a27-9a83-ca1d56655d91','Screening colonoscopy',       'GI Suite 1',  now()+interval'1 hour',    'Ready'),
('bd68968d-514a-4d43-aa55-43aebdf1eee4','6b4233ed-0d17-461d-b369-57a2ace13803','515b82b3-c891-44df-89f9-5af079671b11','Upper GI endoscopy',          'GI Suite 2',  now()+interval'2 hour',    'Prep in progress'),
('88e51d8f-4634-4188-8803-5f26363c0f8b','6b4233ed-0d17-461d-b369-57a2ace13803','a6bf1d03-8dd7-453f-b6ae-91164b374507','Surveillance colonoscopy',    'GI Suite 1',  now()+interval'4 hour',    'Needs consent'),
('60527c77-d4db-4320-b92e-314a30f499fe','6b4233ed-0d17-461d-b369-57a2ace13803','5ddd29ed-e57f-4206-940f-c52ce1a5d2ff','Upper GI endoscopy',          'GI Suite 2',  now()+interval'5 hour',    'Scheduled'),
('52c1f729-87f0-4a86-90c6-6cb1f63b68f7','6b4233ed-0d17-461d-b369-57a2ace13803','d1d2f28a-8f77-4ed0-b917-cb1f88ffa888','ERCP biliary drainage',       'GI Suite 1',  now()+interval'6 hour',    'Scheduled'),
-- GI tomorrow
('3326147c-a54f-4122-bb7c-2c52febefe5d','6b4233ed-0d17-461d-b369-57a2ace13803','421b13df-0296-4fda-8c7b-434ef0cd04d7','Diagnostic colonoscopy',      'GI Suite 2',  now()+interval'1 day',     'Scheduled'),
('cfc0eef9-239c-48c2-a11e-ad86b46def6a','6b4233ed-0d17-461d-b369-57a2ace13803','a25ba225-7e5b-4db3-827d-4e1d2fe07208','Upper GI endoscopy',          'GI Suite 1',  now()+interval'25 hour',   'Scheduled'),
('4d1c1c7a-0a60-44cd-abea-f2ab367efd43','6b4233ed-0d17-461d-b369-57a2ace13803','c55849a6-26de-4c80-8a7a-650de81d0f61','Follow-up colonoscopy',       'GI Suite 2',  now()+interval'26 hour',   'Scheduled'),
('1859a980-e4e4-4e50-a521-ec64909276ca','6b4233ed-0d17-461d-b369-57a2ace13803','b8caf07f-9485-4383-a18e-e170e741515d','ERCP CBD stone removal',      'GI Suite 1',  now()+interval'28 hour',   'Scheduled'),
('4410446f-bcde-40e0-bea8-f90570d158b9','6b4233ed-0d17-461d-b369-57a2ace13803','8d3b5425-0185-479b-860b-3aec829496aa','Screening colonoscopy',       'GI Suite 2',  now()+interval'29 hour',   'Scheduled'),
-- GI day 3
('ea3b0c93-6623-43a3-b57a-18597d75dbf4','6b4233ed-0d17-461d-b369-57a2ace13803','e1c040ad-be3c-441a-9597-0c05e45c29fe','Upper GI + biopsy',           'GI Suite 1',  now()+interval'49 hour',   'Scheduled'),
('318572c4-cfbc-4c7f-8444-806e5201afa6','6b4233ed-0d17-461d-b369-57a2ace13803','1d058008-76aa-4ce8-9832-e2a8de0f5c2f','Diagnostic colonoscopy',      'GI Suite 2',  now()+interval'50 hour',   'Scheduled'),
('53acacec-83bf-438c-b5d8-9daa78531079','6b4233ed-0d17-461d-b369-57a2ace13803','3e48bf4d-dc79-4a4c-a778-f28dc660536d','ERCP biliary stent',          'GI Suite 1',  now()+interval'52 hour',   'Scheduled'),
('71497fff-febc-4c8f-a5c1-944cea4022d6','6b4233ed-0d17-461d-b369-57a2ace13803','a66d3755-cc1f-49fa-ac1c-d4278b8d94e3','Upper GI endoscopy',          'GI Suite 2',  now()+interval'53 hour',   'Scheduled'),
('ec85bf23-3812-4a11-8e1d-2ed86921a67a','6b4233ed-0d17-461d-b369-57a2ace13803','ebd836dc-9146-41b0-9d29-e2fdb066a427','Surveillance colonoscopy',    'GI Suite 1',  now()+interval'54 hour',   'Scheduled'),
-- Pulmonology today
('0e7221eb-ddad-4318-b256-6250c0edf250','6b4233ed-0d17-461d-b369-57a2ace13803','86de8c08-a730-4fd6-a4e5-a74a9a5281ed','Flexible bronchoscopy',       'Pulm Room 1', now()+interval'1 hour',    'Ready'),
('8053c246-4b8b-464f-9470-33fff3d26b4e','6b4233ed-0d17-461d-b369-57a2ace13803','fdd4365b-f691-44c5-b7e7-b3d4a414329e','Bronchoscopy with BAL',       'Pulm Room 2', now()+interval'2 hour',    'Prep in progress'),
('20b258cf-c999-45c7-9d05-e198ffb6f038','6b4233ed-0d17-461d-b369-57a2ace13803','737b6e2f-29c6-4618-9797-dbac55eb42c0','Diagnostic bronchoscopy',     'Pulm Room 1', now()+interval'4 hour',    'Needs consent'),
('022306d2-490e-44e8-b39d-64b26189efe5','6b4233ed-0d17-461d-b369-57a2ace13803','5afcec16-69a1-4095-8098-d31e99a3c5ba','TBLB biopsy bronchoscopy',    'Pulm Room 2', now()+interval'5 hour',    'Scheduled'),
('e499418b-6740-4a94-b0c8-a57e67ea4c34','6b4233ed-0d17-461d-b369-57a2ace13803','d11e6534-95b9-4c5b-8dbb-5e34045799d9','Repeat bronchoscopy',         'Pulm Room 1', now()+interval'6 hour',    'Scheduled'),
-- Pulmonology tomorrow
('2175e19c-6ebf-4a64-82cf-58f397659593','6b4233ed-0d17-461d-b369-57a2ace13803','07e31f3d-bdae-4d17-bd83-9c4fc53d4151','Flexible bronchoscopy',       'Pulm Room 1', now()+interval'25 hour',   'Scheduled'),
('a1b4dfb7-06d8-4c14-a3ce-95ce0592ad0c','6b4233ed-0d17-461d-b369-57a2ace13803','287b134f-0c05-44ce-8944-ae3f2f3e990d','Bronchoscopy with BAL',       'Pulm Room 2', now()+interval'26 hour',   'Scheduled'),
('724b7069-cb13-4a21-b05c-d1f579d016d5','6b4233ed-0d17-461d-b369-57a2ace13803','a7e1ba3c-d10a-4e7a-b3cb-e8028f9babf8','EBUS bronchoscopy',           'Pulm Room 1', now()+interval'27 hour',   'Scheduled'),
('7d27fa28-4400-4c2b-a923-a382e294692a','6b4233ed-0d17-461d-b369-57a2ace13803','81c667be-7ac7-44f3-9b2b-d9d66d4d2bc6','Diagnostic bronchoscopy',     'Pulm Room 2', now()+interval'29 hour',   'Scheduled'),
('47c6ecf6-8eb9-4daa-b758-75a918b3ce0e','6b4233ed-0d17-461d-b369-57a2ace13803','d5e0ea0a-0e4e-441a-9bd5-e96cd26fc91c','Flexible bronchoscopy',       'Pulm Room 1', now()+interval'30 hour',   'Scheduled'),
-- Pulmonology day 3
('96f264d6-79b1-4441-b3ad-a4443150a55c','6b4233ed-0d17-461d-b369-57a2ace13803','1202a7fc-849d-4b4a-92d5-87ab73da9d79','Repeat BAL bronchoscopy',     'Pulm Room 2', now()+interval'49 hour',   'Scheduled'),
('142d5afb-e9d7-426a-bb46-b774d8c40961','6b4233ed-0d17-461d-b369-57a2ace13803','2110630a-1ada-47aa-ae1d-ff7a461f1fe3','TBLB biopsy',                 'Pulm Room 1', now()+interval'50 hour',   'Scheduled'),
('e7a56fdf-286f-4f46-8243-ec079aa5a0f4','6b4233ed-0d17-461d-b369-57a2ace13803','3882d273-5071-403b-9e71-9fde96f10ebf','Flexible bronchoscopy',       'Pulm Room 2', now()+interval'52 hour',   'Scheduled'),
('6813e70e-bf8e-4723-8495-de211e4791be','6b4233ed-0d17-461d-b369-57a2ace13803','358e8160-98b8-4076-ad0f-ffc6458e4de7','Diagnostic bronchoscopy',     'Pulm Room 1', now()+interval'53 hour',   'Scheduled'),
('e5df4658-3a7c-4f84-a150-24c095c12fd2','6b4233ed-0d17-461d-b369-57a2ace13803','20451d64-c490-4424-b8fd-29b4f050ce29','Bronchoscopy with BAL',       'Pulm Room 2', now()+interval'54 hour',   'Scheduled'),
-- Cardiology today
('1d0ec443-4df4-49e9-8f6f-d256973ceb54','6b4233ed-0d17-461d-b369-57a2ace13803','7f3f007c-e19d-4b4e-898f-608cc1de9437','Coronary angiography',        'Cath Lab A',  now()+interval'1 hour',    'Ready'),
('0a5e5fd0-101c-4df2-b626-cf667635f8f3','6b4233ed-0d17-461d-b369-57a2ace13803','59402a8a-467e-4081-8e84-68a245c5452e','Diagnostic catheterization',  'Cath Lab B',  now()+interval'2 hour',    'Needs consent'),
('698d4f9f-59d2-4c8f-807e-2ca72efdda09','6b4233ed-0d17-461d-b369-57a2ace13803','95326ea3-84ac-4044-ade4-f6bd34fb78a0','PCI — stent placement',       'Cath Lab A',  now()+interval'4 hour',    'Ready'),
('f1f78ac7-b87c-450d-b4c6-d6c34e0c8936','6b4233ed-0d17-461d-b369-57a2ace13803','78f6f779-4d36-4a3a-8f63-6e65ce37ba23','Right heart catheterization', 'Cath Lab B',  now()+interval'5 hour',    'Scheduled'),
('8b5bf7ea-e95a-4ac6-a71e-1c64e4f9415a','6b4233ed-0d17-461d-b369-57a2ace13803','709bad1b-7921-4c2d-a9a3-f5a6efa98d65','Echocardiography',            'Echo Lab',    now()+interval'6 hour',    'Scheduled'),
-- Cardiology tomorrow
('4e8e257e-cc38-472d-87f5-8962bb500821','6b4233ed-0d17-461d-b369-57a2ace13803','d92dfc1f-792e-45cb-8fc1-28508a9e51b2','Coronary angiography',        'Cath Lab A',  now()+interval'25 hour',   'Scheduled'),
('d4bd8f0d-4da1-46c4-8655-3d65ac72cbc5','6b4233ed-0d17-461d-b369-57a2ace13803','f2e1ecd0-4aea-41f2-a1db-1390bb7c849b','PCI — drug-eluting stent',   'Cath Lab B',  now()+interval'26 hour',   'Scheduled'),
('7f88e661-6b09-4ef6-87d7-3bbb1dcc5639','6b4233ed-0d17-461d-b369-57a2ace13803','02dc26e9-7b36-422a-97de-16a96ae2fabc','Diagnostic catheterization',  'Cath Lab A',  now()+interval'27 hour',   'Scheduled'),
('687c11aa-bfab-49d9-825c-093ed7493eb3','6b4233ed-0d17-461d-b369-57a2ace13803','2a04d908-719a-4477-89e5-d92c8b718c62','Echocardiography',            'Echo Lab',    now()+interval'29 hour',   'Scheduled'),
('ab531128-bbb5-4269-b422-1ff4ad5ef030','6b4233ed-0d17-461d-b369-57a2ace13803','8bd1dd60-0aa8-4505-8cb3-75b323d00278','Coronary angiography',        'Cath Lab B',  now()+interval'30 hour',   'Scheduled'),
-- Cardiology day 3
('b108997c-dc8b-4eaf-bb3c-73c6460424d2','6b4233ed-0d17-461d-b369-57a2ace13803','5885a71c-2009-47aa-b0cd-b0cde45f6b8d','PCI — NSTEMI',               'Cath Lab A',  now()+interval'49 hour',   'Scheduled'),
('571776a7-9f77-4ac7-833a-e0f5266075f5','6b4233ed-0d17-461d-b369-57a2ace13803','9580bad6-8f1f-45bb-86c7-f2137b666bb3','Diagnostic catheterization',  'Cath Lab B',  now()+interval'50 hour',   'Scheduled'),
('32a48e77-afcd-4914-a3da-4498024235ec','6b4233ed-0d17-461d-b369-57a2ace13803','7f874b47-f2fe-4e73-8537-1c644a924417','Coronary angiography',        'Cath Lab A',  now()+interval'52 hour',   'Scheduled'),
('be3cbb36-54b5-4bab-b6f8-c7e56259a553','6b4233ed-0d17-461d-b369-57a2ace13803','5256e8ad-7ad0-4a7a-973e-53238026c8d6','Right heart catheterization', 'Cath Lab B',  now()+interval'53 hour',   'Scheduled'),
('58be839e-eab7-44cb-be4e-fd17cbc95b64','6b4233ed-0d17-461d-b369-57a2ace13803','d20c010a-4bd7-483c-b667-fb1934c853cb','Repeat coronary angiography', 'Cath Lab A',  now()+interval'54 hour',   'Scheduled')
ON CONFLICT (id) DO NOTHING;

-- ── 6. PROCEDURES (36 total — 12 per specialty) ─────────────
-- Status mix: 4 completed + 4 in_progress + 4 draft per specialty

INSERT INTO procedures (id, org_id, patient_id, user_id, template_id, specialty, status, title, fields_json, started_at, completed_at, created_at, updated_at) VALUES

-- ══ GI COMPLETED (4) ══
('0d52e4a9-0d16-48aa-99f7-341074b1d3b2','6b4233ed-0d17-461d-b369-57a2ace13803','eb79711f-3795-4a27-9a83-ca1d56655d91',null,'b626722f-3ee4-4250-8473-9b9034a1921b','Gastroenterology','completed','Screening colonoscopy — Suresh Mehta',
'{"indication":"Routine cancer screening age 55+, family history of CRC","prep_quality":"Excellent","cecum_reached":"Yes","withdrawal_time":9,"polyps_found":"1","findings":"Single 6 mm sessile polyp in sigmoid colon at 30 cm from anal verge. Cecum reached and ileocecal valve visualised. Rest of colon unremarkable. No active bleeding.","interventions":"Cold snare polypectomy performed. Specimen retrieved and sent for histopathology (labelled Sigmoid Polyp A). Haemostasis confirmed — no clipping required.","complications":"None"}',
now()-interval'3 hour', now()-interval'2 hour 20 min', now()-interval'3 hour', now()-interval'2 hour 20 min'),

('66d3c6ca-ddd4-42f8-b097-1a742bf807f5','6b4233ed-0d17-461d-b369-57a2ace13803','5ddd29ed-e57f-4206-940f-c52ce1a5d2ff',null,'9e8229a8-064b-4c52-937b-b9d79d38562f','Gastroenterology','completed','Upper GI endoscopy — Priya Chaudhary',
'{"indication":"Epigastric pain and heartburn for 3 months, no alarm features","route":"Oral","sedation":"Lignocaine 10% throat spray, no IV sedation — patient cooperative","findings":"Oesophagus: LA Grade B reflux oesophagitis at Z-line. Irregular Z-line, tongues of columnar mucosa 1-2 cm. Stomach: Antral erythema and nodularity. CLO test performed — strongly positive. Duodenum D1 and D2 normal, no ulcer.","h_pylori_test":"Positive","biopsies":"Antral biopsy x2 for CLO test — positive. Biopsy sent for histology confirming H.pylori gastritis.","complications":"None"}',
now()-interval'5 hour', now()-interval'4 hour 25 min', now()-interval'5 hour', now()-interval'4 hour 25 min'),

('089110fd-d8e0-4c9b-ba03-d8c9774dc3de','6b4233ed-0d17-461d-b369-57a2ace13803','a25ba225-7e5b-4db3-827d-4e1d2fe07208',null,'b626722f-3ee4-4250-8473-9b9034a1921b','Gastroenterology','completed','Diagnostic colonoscopy — Dinesh Bhatt',
'{"indication":"Altered bowel habit and 4 kg weight loss over 3 months","prep_quality":"Good","cecum_reached":"Yes","withdrawal_time":12,"polyps_found":"2","findings":"Two polyps identified: 8 mm sessile polyp in descending colon at 45 cm and 5 mm pedunculated polyp in sigmoid at 28 cm. No mass lesion seen. Terminal ileum normal on intubation.","interventions":"Both polyps removed by snare polypectomy. Specimens sent separately — descending colon polyp (A) and sigmoid polyp (B). Haemostasis achieved. Sent for urgent histopathology.","complications":"None"}',
now()-interval'6 hour', now()-interval'5 hour 10 min', now()-interval'6 hour', now()-interval'5 hour 10 min'),

('606a4535-e360-4307-b0b3-3189792dda79','6b4233ed-0d17-461d-b369-57a2ace13803','d1d2f28a-8f77-4ed0-b917-cb1f88ffa888',null,'582e94b5-e655-4c2c-a922-795798c9abaf','Gastroenterology','completed','ERCP CBD stone removal — Mohan Agarwal',
'{"indication":"CBD stone with obstructive jaundice — bilirubin 9.4 mg/dL, fever, right upper quadrant pain for 2 days","fluoroscopy":"Yes","cannulation":"Yes — native","findings":"CBD dilated to 14 mm on cholangiogram. Single large 10 mm stone in distal CBD confirmed. No intrahepatic duct dilatation. Cystic duct fills normally.","intervention":"Endoscopic sphincterotomy performed. 10 mm stone extracted intact using balloon catheter after sphincterotomy. Occlusion cholangiogram post-extraction confirms complete clearance.","stent_placed":"No","stone_extracted":"Yes","complications":"None"}',
now()-interval'7 hour', now()-interval'6 hour', now()-interval'7 hour', now()-interval'6 hour'),

-- ══ GI IN PROGRESS (4) ══
('872f01ca-cc00-4f07-ab92-0ea2afcbf478','6b4233ed-0d17-461d-b369-57a2ace13803','515b82b3-c891-44df-89f9-5af079671b11',null,'9e8229a8-064b-4c52-937b-b9d79d38562f','Gastroenterology','in_progress','Upper GI endoscopy — Kavita Sharma',
'{"indication":"Haematemesis — one episode yesterday, Hb 9.2 g/dL","route":"Oral","sedation":"Midazolam 2.5 mg IV + Fentanyl 50 mcg IV — patient sedated, SpO2 98%"}',
now()-interval'25 min', null, now()-interval'25 min', now()),

('6c0654da-06cf-48f1-a0e7-5e6e6b408d63','6b4233ed-0d17-461d-b369-57a2ace13803','b8caf07f-9485-4383-a18e-e170e741515d',null,'582e94b5-e655-4c2c-a922-795798c9abaf','Gastroenterology','in_progress','ERCP — Ramesh Trivedi',
'{"indication":"Recurrent CBD stones, previous cholecystectomy, bilirubin 6.1 mg/dL","fluoroscopy":"Yes","cannulation":"Yes — native"}',
now()-interval'35 min', null, now()-interval'35 min', now()),

('33d066eb-94ee-425c-8169-a965593f6af3','6b4233ed-0d17-461d-b369-57a2ace13803','8d3b5425-0185-479b-860b-3aec829496aa',null,'b626722f-3ee4-4250-8473-9b9034a1921b','Gastroenterology','in_progress','Screening colonoscopy — Geeta Rana',
'{"indication":"Age-appropriate screening, no symptoms","prep_quality":"Excellent","cecum_reached":"Yes","withdrawal_time":7}',
now()-interval'18 min', null, now()-interval'18 min', now()),

('75e78f49-4890-4efe-ab2c-e967dcf844be','6b4233ed-0d17-461d-b369-57a2ace13803','e1c040ad-be3c-441a-9597-0c05e45c29fe',null,'9e8229a8-064b-4c52-937b-b9d79d38562f','Gastroenterology','in_progress','Upper GI endoscopy — Vivek Kapoor',
'{"indication":"Dysphagia to solids for 6 weeks, progressive","route":"Oral","sedation":"Midazolam 3 mg IV + Fentanyl 50 mcg IV"}',
now()-interval'12 min', null, now()-interval'12 min', now()),

-- ══ GI DRAFT (4) ══
('931ea223-a4dc-4c9c-9cf5-edbf9076377f','6b4233ed-0d17-461d-b369-57a2ace13803','a6bf1d03-8dd7-453f-b6ae-91164b374507',null,'b626722f-3ee4-4250-8473-9b9034a1921b','Gastroenterology','draft','Surveillance colonoscopy — Rajan Patel',
'{"indication":"3-year surveillance post tubular adenoma removal 2022"}',
now()+interval'4 hour', null, now(), now()),

('d2b07125-2412-4858-a860-9f0517b581dc','6b4233ed-0d17-461d-b369-57a2ace13803','421b13df-0296-4fda-8c7b-434ef0cd04d7',null,'b626722f-3ee4-4250-8473-9b9034a1921b','Gastroenterology','draft','Diagnostic colonoscopy — Lata Verma',
'{"indication":"Rectal bleeding for 2 months, aged 46"}',
now()+interval'1 day', null, now(), now()),

('3c6615ac-6f1c-4f88-8bb6-942b1653559c','6b4233ed-0d17-461d-b369-57a2ace13803','3e48bf4d-dc79-4a4c-a778-f28dc660536d',null,'582e94b5-e655-4c2c-a922-795798c9abaf','Gastroenterology','draft','ERCP biliary stent — Harshad Shah',
'{"indication":"Inoperable periampullary carcinoma, bilirubin 18 mg/dL — palliation"}',
now()+interval'50 hour', null, now(), now()),

('f4089253-3a4f-4a1c-b35a-ca06fb42ead1','6b4233ed-0d17-461d-b369-57a2ace13803','a66d3755-cc1f-49fa-ac1c-d4278b8d94e3',null,'9e8229a8-064b-4c52-937b-b9d79d38562f','Gastroenterology','draft','Upper GI endoscopy — Pooja Desai',
'{"indication":"Nausea and vomiting for 3 weeks, rule out gastroparesis or outlet obstruction"}',
now()+interval'53 hour', null, now(), now()),

-- ══ PULMONOLOGY COMPLETED (4) ══
('262b8769-3a20-4c6c-aac2-4d6e3f9c9382','6b4233ed-0d17-461d-b369-57a2ace13803','86de8c08-a730-4fd6-a4e5-a74a9a5281ed',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','completed','Flexible bronchoscopy with BAL — Nirmala Iyer',
'{"indication":"Persistent cough with right lower lobe consolidation on CT chest, sputum inconclusive","route":"Nasal","sedation":"Midazolam 2 mg IV + Fentanyl 50 mcg IV, O2 via nasal cannula at 4 L/min","findings":"Vocal cords normal bilaterally. Carina sharp and central. Left bronchial tree: No abnormality. Right lower lobe B9 segment: Mucosal erythema and thick yellowish secretions. No endobronchial mass or bleeding.","specimens":"BAL from RLL B9: 60 mL saline instilled in 3 × 20 mL aliquots, 35 mL (58%) recovered. Sent for cytology, AFB smear + culture, bacterial C&S and fungal culture.","lavage":"Yes","complications":"None"}',
now()-interval'4 hour', now()-interval'3 hour 15 min', now()-interval'4 hour', now()-interval'3 hour 15 min'),

('2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','6b4233ed-0d17-461d-b369-57a2ace13803','fdd4365b-f691-44c5-b7e7-b3d4a414329e',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','completed','Bronchoscopy with TBLB — Deepak Joshi',
'{"indication":"Bilateral micronodular infiltrates on HRCT, suspected sarcoidosis","route":"Oral","sedation":"Midazolam 3 mg IV + Fentanyl 75 mcg IV + Atropine 0.6 mg IM pre-procedure","findings":"Bilateral bronchial mucosa shows mild erythema diffusely. Carina broadened — suggestive of subcarinal lymphadenopathy. No endobronchial lesion. Cobblestoning of mucosa in right upper lobe.","specimens":"TBLB from RUL x6 pieces. Bronchial washings from bilateral lower lobes. Sent for histopathology, AFB, PCR TB and fungal culture.","lavage":"No","complications":"None"}',
now()-interval'6 hour', now()-interval'5 hour 10 min', now()-interval'6 hour', now()-interval'5 hour 10 min'),

('120fd93a-aeb5-427e-af56-c6890fe66835','6b4233ed-0d17-461d-b369-57a2ace13803','5afcec16-69a1-4095-8098-d31e99a3c5ba',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','completed','Diagnostic bronchoscopy — Rekha Krishnan',
'{"indication":"Haemoptysis — 3 episodes, right hilar mass on CT, smoker 30 pack-years","route":"Nasal","sedation":"Midazolam 2 mg IV + Fentanyl 50 mcg IV, SpO2 monitored continuously","findings":"Right upper lobe bronchus: Irregular, friable endobronchial lesion at RUL orifice — suspicious for malignancy. Active ooze controlled with ice-cold saline lavage. Left bronchial tree normal.","specimens":"Endobronchial biopsy x4 from RUL lesion. Bronchial brushing x2. Bronchial washing from RUL. All sent for histopathology and cytology.","lavage":"No","complications":"Minor bleeding — controlled with ice-cold saline"}',
now()-interval'5 hour', now()-interval'4 hour', now()-interval'5 hour', now()-interval'4 hour'),

('a62fd497-cb59-46f6-a4e6-cac928b9f190','6b4233ed-0d17-461d-b369-57a2ace13803','287b134f-0c05-44ce-8944-ae3f2f3e990d',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','completed','BAL bronchoscopy — Mukesh Solanki',
'{"indication":"Immunocompromised patient — post renal transplant, bilateral ground glass opacities, suspected PCP or CMV","route":"Oral","sedation":"Propofol 100 mg IV + Fentanyl 50 mcg IV — deeper sedation given immunosuppression","findings":"Bronchial tree bilaterally: Diffuse mucosal pallor, no discrete lesion. Secretions minimal. Both lower lobes show mild mucosal inflammation.","specimens":"BAL from right middle lobe: 100 mL instilled, 55 mL (55%) recovered. Sent for PCP PCR, CMV PCR, bacterial + fungal culture, cell differential.","lavage":"Yes","complications":"Transient desaturation to 90% — recovered with O2 increase"}',
now()-interval'8 hour', now()-interval'7 hour 10 min', now()-interval'8 hour', now()-interval'7 hour 10 min'),

-- ══ PULMONOLOGY IN PROGRESS (4) ══
('3e854f4c-e9c7-4810-a56a-8a1e46234ecb','6b4233ed-0d17-461d-b369-57a2ace13803','737b6e2f-29c6-4618-9797-dbac55eb42c0',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','in_progress','Diagnostic bronchoscopy — Anita Desai',
'{"indication":"Right hilar mass with mediastinal adenopathy on PET-CT, suspected lung malignancy","route":"Oral","sedation":"Midazolam 3 mg IV + Fentanyl 75 mcg IV — procedure ongoing"}',
now()-interval'30 min', null, now()-interval'30 min', now()),

('3535e748-cc1d-4e3b-b782-5807139dbe29','6b4233ed-0d17-461d-b369-57a2ace13803','d11e6534-95b9-4c5b-8dbb-5e34045799d9',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','in_progress','Repeat bronchoscopy — Santosh Yadav',
'{"indication":"Suspected TB, sputum smear x3 negative, CT shows right upper lobe cavitation","route":"Nasal","sedation":"Midazolam 2 mg IV + Fentanyl 50 mcg IV"}',
now()-interval'15 min', null, now()-interval'15 min', now()),

('490deaa6-84a5-40a4-a493-54269667ad17','6b4233ed-0d17-461d-b369-57a2ace13803','81c667be-7ac7-44f3-9b2b-d9d66d4d2bc6',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','in_progress','Bronchoscopy with BAL — Nitin Trivedi',
'{"indication":"Organising pneumonia post COVID-19, non-resolving infiltrates","route":"Nasal","sedation":"Midazolam 2.5 mg IV + Fentanyl 50 mcg IV"}',
now()-interval'20 min', null, now()-interval'20 min', now()),

('31ef2b5b-9e07-467f-ad1b-d0ec37f91970','6b4233ed-0d17-461d-b369-57a2ace13803','2110630a-1ada-47aa-ae1d-ff7a461f1fe3',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','in_progress','TBLB bronchoscopy — Pushpa Barot',
'{"indication":"Interstitial lung disease — UIP pattern on HRCT, histological confirmation needed","route":"Oral","sedation":"Propofol 80 mg IV + Fentanyl 50 mcg IV"}',
now()-interval'40 min', null, now()-interval'40 min', now()),

-- ══ PULMONOLOGY DRAFT (4) ══
('26bacc11-1411-42ca-9f65-d189390d0b86','6b4233ed-0d17-461d-b369-57a2ace13803','07e31f3d-bdae-4d17-bd83-9c4fc53d4151',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','draft','Flexible bronchoscopy — Champa Pillai',
'{"indication":"Recurrent aspiration events, suspected tracheo-oesophageal fistula"}',
now()+interval'25 hour', null, now(), now()),

('1619a93a-9e98-4c78-a90f-d8ea7a3e2d82','6b4233ed-0d17-461d-b369-57a2ace13803','a7e1ba3c-d10a-4e7a-b3cb-e8028f9babf8',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','draft','EBUS bronchoscopy — Bharati Pandya',
'{"indication":"Mediastinal lymphadenopathy, node 2R and 7 enlarged on CT — staging"}',
now()+interval'27 hour', null, now(), now()),

('207205c0-510c-441c-8861-bbbe2d58254e','6b4233ed-0d17-461d-b369-57a2ace13803','d5e0ea0a-0e4e-441a-9bd5-e96cd26fc91c',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','draft','Flexible bronchoscopy — Savita Mehta',
'{"indication":"Post-obstructive pneumonia, right lower lobe collapse, central obstructing lesion suspected"}',
now()+interval'30 hour', null, now(), now()),

('e15e3e6e-c8c0-4994-b02c-ae3593f46326','6b4233ed-0d17-461d-b369-57a2ace13803','358e8160-98b8-4076-ad0f-ffc6458e4de7',null,'c183820b-83ed-40c0-9fc6-86a922f012d8','Pulmonology','draft','Diagnostic bronchoscopy — Hansa Parikh',
'{"indication":"Unexplained pleural effusion — cytology negative, endobronchial cause to be excluded"}',
now()+interval'53 hour', null, now(), now()),

-- ══ CARDIOLOGY COMPLETED (4) ══
('ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','6b4233ed-0d17-461d-b369-57a2ace13803','7f3f007c-e19d-4b4e-898f-608cc1de9437',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','completed','Coronary angiography — Vikram Nair',
'{"indication":"Positive stress test, exertional chest pain, hypertension and dyslipidaemia — known risk factors","access_site":"Right Radial","hemodynamics":"LVEDP 18 mmHg (mildly elevated). Aortic pressure 138/82 mmHg. CO 5.2 L/min. CI 2.8 L/min/m2.","coronaries":"LAD: 70% discrete mid-segment stenosis, TIMI 3 flow. LCx: Non-obstructive irregularities only. RCA: Dominant vessel, 50% proximal stenosis, TIMI 3 flow throughout.","intervention":"No intervention — decision for medical optimisation after heart team discussion. Haemostasis with TR Band, patent radial confirmed.","contrast_ml":95,"fluoro_min":8,"disposition":"Discharge same day. Outpatient cardiology review 2 weeks. Intensify statin, add beta-blocker."}',
now()-interval'5 hour', now()-interval'4 hour 10 min', now()-interval'5 hour', now()-interval'4 hour 10 min'),

('d22ccb0c-2af0-4f3f-83f3-4add96f93436','6b4233ed-0d17-461d-b369-57a2ace13803','95326ea3-84ac-4044-ade4-f6bd34fb78a0',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','completed','PCI with drug-eluting stent — Harish Gupta',
'{"indication":"NSTEMI — troponin I 12.4 ng/mL, ECG ST depression V4-V6, LAD lesion on prior angiogram","access_site":"Right Radial","hemodynamics":"LVEDP 24 mmHg (elevated). BP 142/88 pre-procedure. HR 92. CO 4.6 L/min.","coronaries":"LAD: Critical 90% mid-segment stenosis with TIMI 2 flow. LCx: 40% non-obstructive. RCA: Normal. LV systolic function mildly reduced EF 45%.","intervention":"PCI to LAD mid: Lesion pre-dilated with 2.5×15 mm balloon. XIENCE 3.0×28 mm DES deployed at 14 atm. Post-dilated to 3.25 mm. Final TIMI 3 flow, no residual stenosis, no dissection on OCT.","contrast_ml":130,"fluoro_min":18,"disposition":"Admitted to CCU for 24 h monitoring. Dual antiplatelet therapy initiated — Aspirin 75 mg + Ticagrelor 90 mg BD."}',
now()-interval'3 hour', now()-interval'1 hour 45 min', now()-interval'3 hour', now()-interval'1 hour 45 min'),

('bf39a245-3c9c-4464-b83d-d5ccb5140a22','6b4233ed-0d17-461d-b369-57a2ace13803','709bad1b-7921-4c2d-a9a3-f5a6efa98d65',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','completed','Right heart catheterization — Sanjay Kulkarni',
'{"indication":"Severe exertional dyspnoea NYHA III, suspected pulmonary hypertension on echo — sPAP 65 mmHg","access_site":"Right Femoral","hemodynamics":"RA: 12 mmHg. RV: 72/10 mmHg. PA: 71/32/48 mmHg (mean 48). PCWP: 14 mmHg. CO: 3.8 L/min (thermodilution). PVR: 9 Wood units. Vasoreactivity test: NO 40 ppm — non-reactive (sPAP drop < 10 mmHg).","coronaries":"Not assessed — right heart only procedure","intervention":"No intervention. Haemodynamics documented for pulmonary hypertension classification.","contrast_ml":30,"fluoro_min":5,"disposition":"Pre-group 1 PAH confirmed. Refer to PAH specialist — initiate targeted therapy."}',
now()-interval'7 hour', now()-interval'6 hour 20 min', now()-interval'7 hour', now()-interval'6 hour 20 min'),

('103c9497-57d1-40f9-a8a8-fb60c1d13177','6b4233ed-0d17-461d-b369-57a2ace13803','f2e1ecd0-4aea-41f2-a1db-1390bb7c849b',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','completed','Coronary angiography — Prakash Reddy',
'{"indication":"Angina CCS class III despite optimal medical therapy, previous CABG 2018 — graft assessment","access_site":"Right Radial","hemodynamics":"LVEDP 16 mmHg. BP 126/74. HR 68. EF preserved at 55%.","coronaries":"Native LAD: Occluded proximally (chronic). Native LCx: 80% OM1 stenosis. Native RCA: 70% mid stenosis. Grafts: LIMA to LAD patent with TIMI 3. SVG to OM1: Occluded. SVG to RCA: Patent, 50% graft body stenosis.","intervention":"PCI to LCx OM1: 2.75×24 mm DES deployed. SVG-RCA will be managed medically given moderate stenosis and patent native RCA collaterals.","contrast_ml":145,"fluoro_min":22,"disposition":"Admit overnight. Intensify antiplatelet. Cardiac rehab referral."}',
now()-interval'9 hour', now()-interval'7 hour 30 min', now()-interval'9 hour', now()-interval'7 hour 30 min'),

-- ══ CARDIOLOGY IN PROGRESS (4) ══
('320329d0-8277-4e85-97b9-ea16020255a2','6b4233ed-0d17-461d-b369-57a2ace13803','59402a8a-467e-4081-8e84-68a245c5452e',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','in_progress','Diagnostic catheterization — Sunita Rao',
'{"indication":"Valvular heart disease evaluation pre-MVR surgery — severe mitral stenosis, MVA 0.8 cm2 on echo","access_site":"Right Femoral","hemodynamics":"Currently recording haemodynamics — procedure ongoing"}',
now()-interval'40 min', null, now()-interval'40 min', now()),

('f246e2af-df63-4397-8871-e1197a4a30a0','6b4233ed-0d17-461d-b369-57a2ace13803','78f6f779-4d36-4a3a-8f63-6e65ce37ba23',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','in_progress','PCI — NSTEMI — Ajay Singh',
'{"indication":"NSTEMI with dynamic ECG changes — troponin rising, referred from district hospital","access_site":"Right Radial","hemodynamics":"BP 118/76. HR 104. LVEDP 26 mmHg — elevated"}',
now()-interval'55 min', null, now()-interval'55 min', now()),

('e7e93f8d-7ad2-4ee7-bbea-30c44d5c28c0','6b4233ed-0d17-461d-b369-57a2ace13803','d92dfc1f-792e-45cb-8fc1-28508a9e51b2',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','in_progress','Coronary angiography — Malti Rathore',
'{"indication":"Stable angina CCS II, non-invasive tests borderline — diagnostic angiography for decision-making","access_site":"Right Radial","hemodynamics":"BP 132/80. HR 74. Procedure ongoing."}',
now()-interval'20 min', null, now()-interval'20 min', now()),

('c4715ebe-0186-4850-9905-6a5fff206bcd','6b4233ed-0d17-461d-b369-57a2ace13803','02dc26e9-7b36-422a-97de-16a96ae2fabc',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','in_progress','Diagnostic catheterization — Usha Pillai',
'{"indication":"Congenital heart disease — ASD evaluation for percutaneous closure planning","access_site":"Right Femoral","hemodynamics":"Qp:Qs calculation in progress"}',
now()-interval'30 min', null, now()-interval'30 min', now()),

-- ══ CARDIOLOGY DRAFT (4) ══
('42485619-e460-47a2-b3e2-a2c6e82567b0','6b4233ed-0d17-461d-b369-57a2ace13803','2a04d908-719a-4477-89e5-d92c8b718c62',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','draft','Coronary angiography — Ramakrishna Iyer',
'{"indication":"Diabetes + CKD stage 3, silent ischaemia on nuclear scan"}',
now()+interval'25 hour', null, now(), now()),

('c435120c-f9be-44bb-bc0b-8554316a73c1','6b4233ed-0d17-461d-b369-57a2ace13803','5885a71c-2009-47aa-b0cd-b0cde45f6b8d',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','draft','PCI — NSTEMI — Naresh Agarwal',
'{"indication":"NSTEMI admitted tonight, troponin 8.2 — scheduled for angiogram tomorrow morning"}',
now()+interval'12 hour', null, now(), now()),

('139cf489-2eeb-4f0e-9fb9-bc873b8deaef','6b4233ed-0d17-461d-b369-57a2ace13803','7f874b47-f2fe-4e73-8537-1c644a924417',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','draft','Coronary angiography — Dilip Pandya',
'{"indication":"Chest pain, dyspnoea, elderly patient — risk stratification"}',
now()+interval'52 hour', null, now(), now()),

('a7e1acf9-50f4-4ca6-b6e8-5fccd64a5399','6b4233ed-0d17-461d-b369-57a2ace13803','5256e8ad-7ad0-4a7a-973e-53238026c8d6',null,'c2e270a8-7205-44a4-b7a5-4ce27bf0c841','Cardiology','draft','Right heart catheterization — Bhavna Patel',
'{"indication":"Connective tissue disease, suspected pulmonary hypertension — right heart haemodynamics needed"}',
now()+interval'53 hour', null, now(), now())

ON CONFLICT (id) DO NOTHING;

-- ── 7. REPORTS (12 — one per completed procedure) ───────────
INSERT INTO reports (id, procedure_id, pdf_url, report_json) VALUES
('57d61d63-7c5e-4b4e-9af8-8595e1a304b1','0d52e4a9-0d16-48aa-99f7-341074b1d3b2',null,
'{"summary":"Screening colonoscopy completed successfully. Single 6 mm sigmoid polyp removed by cold snare. No complications. Pathology pending.","physician":"Dr. Ramesh Patel, DM Gastroenterology, MRCP","sections":[{"title":"Procedure","content":"Standard diagnostic colonoscopy performed under moderate IV sedation. Bowel preparation was excellent. Cecum intubated — procedure time 22 min, withdrawal time 9 min."},{"title":"Findings","content":"Single 6 mm sessile polyp in sigmoid colon at 30 cm from anal verge. Morphology Paris 0-Is. Remainder of colon to cecum and ileocecal valve normal."},{"title":"Interventions","content":"Cold snare polypectomy with hot snare backup standby. Specimen retrieved intact, fixed in formalin and labelled Sigmoid Polyp A — sent for histopathology."},{"title":"Recommendations","content":"Await histopathology. If tubular adenoma: surveillance colonoscopy in 3 years per BSG guidelines. High-fibre diet and lifestyle advice given."}]}'
),
('bea9d536-6c0e-4d0d-9cdc-a0235c02d365','66d3c6ca-ddd4-42f8-b097-1a742bf807f5',null,
'{"summary":"Upper GI endoscopy: LA Grade B reflux oesophagitis and H.pylori positive gastritis confirmed. Triple therapy prescribed.","physician":"Dr. Ramesh Patel, DM Gastroenterology, MRCP","sections":[{"title":"Oesophagus","content":"LA Grade B reflux oesophagitis at Z-line. Irregular Z-line with 1-2 cm tongues of columnar mucosa. No dysplasia suspected clinically."},{"title":"Stomach","content":"Antral erythema and nodularity. CLO test strongly positive. Biopsy x2 sent for histology."},{"title":"Duodenum","content":"D1 and D2 normal. No ulcer or mass."},{"title":"Treatment","content":"H.pylori triple therapy initiated: Amoxicillin 1 g BD + Clarithromycin 500 mg BD + Pantoprazole 40 mg BD x14 days. Test of cure with UBT at 6 weeks off PPI."}]}'
),
('6ed596b8-2cf1-4935-a849-5d6dbbac2674','089110fd-d8e0-4c9b-ba03-d8c9774dc3de',null,
'{"summary":"Colonoscopy: Two polyps (8 mm descending + 5 mm sigmoid) removed by snare polypectomy. Urgent histopathology requested given weight loss.","physician":"Dr. Ramesh Patel, DM Gastroenterology, MRCP","sections":[{"title":"Findings","content":"8 mm sessile polyp in descending colon at 45 cm (Paris 0-Is) and 5 mm pedunculated polyp in sigmoid at 28 cm (Paris 0-Ip). No mass lesion. Terminal ileum normal."},{"title":"Interventions","content":"Both polyps removed by snare polypectomy. Labelled separately A (descending) and B (sigmoid) — urgent histopathology requested."},{"title":"Recommendations","content":"Urgent histopathology within 5 working days. CT abdomen/pelvis if advanced adenoma confirmed. Gastroenterology OPD in 2 weeks."}]}'
),
('2b661d31-0ce7-4c9e-9f1e-97674fd5f414','606a4535-e360-4307-b0b3-3189792dda79',null,
'{"summary":"ERCP: 10 mm CBD stone extracted via sphincterotomy. Complete ductal clearance confirmed. No stent required. No complications.","physician":"Dr. Ramesh Patel, DM Gastroenterology, MRCP","sections":[{"title":"Cholangiogram","content":"CBD dilated 14 mm. Single 10 mm stone in distal CBD. No intrahepatic ductal dilatation. Normal cystic duct filling."},{"title":"Intervention","content":"Endoscopic sphincterotomy performed with needle-knife pre-cut not required. Stone extracted intact using balloon catheter. Occlusion cholangiogram confirmed complete clearance."},{"title":"Post-procedure","content":"No immediate complications. Patient transferred to recovery. LFTs to be rechecked at 4 hours. Oral fluids after 2 hours."}]}'
),
('2b2a3d24-1cd8-4bf1-9f78-775a32fae06b','262b8769-3a20-4c6c-aac2-4d6e3f9c9382',null,
'{"summary":"Flexible bronchoscopy with BAL completed. RLL mucosal erythema and secretions noted. BAL samples sent for AFB, bacterial culture and cytology. No complications.","physician":"Dr. Sunil Krishnaswamy, DM Pulmonology, FCCP","sections":[{"title":"Airway Assessment","content":"Vocal cords normal. Carina sharp. Left bronchial tree normal. RLL B9: Mucosal erythema, thick yellowish secretions."},{"title":"BAL","content":"60 mL saline instilled in 3 aliquots from RLL B9. 35 mL (58%) recovered. Sent for: AFB smear + culture, bacterial C&S, fungal culture, cytology."},{"title":"Recommendations","content":"Start empirical antibiotics pending culture. Repeat CT chest 6 weeks if clinical improvement. Follow-up OPD 2 weeks."}]}'
),
('516f270d-4d96-4f5b-8c61-cdce7df8dc88','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb',null,
'{"summary":"Bronchoscopy with TBLB: Cobblestoning and subcarinal broadening noted. TBLB x6 sent — awaiting histopathology for sarcoidosis confirmation.","physician":"Dr. Sunil Krishnaswamy, DM Pulmonology, FCCP","sections":[{"title":"Findings","content":"Bilateral mucosal erythema and cobblestoning. Broadened carina — subcarinal lymphadenopathy. RUL cobblestoning. No endobronchial lesion."},{"title":"Biopsies","content":"TBLB x6 from RUL. Bronchial washings bilateral lower lobes. Sent for histopathology, AFB PCR, TB PCR, fungal culture."},{"title":"Plan","content":"Await biopsy results. If sarcoidosis confirmed — discuss steroids at MDT. Serum ACE, calcium levels requested."}]}'
),
('e7e01291-cc54-4b76-9c08-572f0db0e6a2','120fd93a-aeb5-427e-af56-c6890fe66835',null,
'{"summary":"Bronchoscopy: Suspicious endobronchial lesion RUL — biopsies taken. Minor bleeding controlled. Awaiting histopathology.","physician":"Dr. Sunil Krishnaswamy, DM Pulmonology, FCCP","sections":[{"title":"Findings","content":"Right upper lobe bronchus orifice: Irregular, friable endobronchial lesion with contact bleeding. Left bronchial tree normal."},{"title":"Biopsies","content":"Endobronchial biopsy x4 from RUL lesion. Bronchial brushing x2. Bronchial washing RUL. All sent for histopathology and cytology."},{"title":"Complications","content":"Minor endobronchial bleeding managed with ice-cold saline lavage 50 mL x2. Haemostasis confirmed before scope withdrawal."},{"title":"Urgent","content":"Urgent histopathology requested — suspected endobronchial carcinoma. Oncology and thoracic surgery referral initiated."}]}'
),
('5e07b0c8-f61d-4285-9a75-1243bc015a64','a62fd497-cb59-46f6-a4e6-cac928b9f190',null,
'{"summary":"BAL bronchoscopy in immunocompromised patient. RML BAL sent for PCP and CMV PCR. Transient desaturation — resolved. No permanent complications.","physician":"Dr. Sunil Krishnaswamy, DM Pulmonology, FCCP","sections":[{"title":"Findings","content":"Bilateral bronchial tree pallor. No discrete lesion. Minimal secretions. Bilateral lower lobe mucosal inflammation."},{"title":"BAL","content":"RML BAL: 100 mL instilled, 55 mL (55%) recovered. Sent for PCP PCR, CMV PCR, bacterial + fungal culture, cell differential."},{"title":"Complications","content":"Transient SpO2 drop to 90% at 8 min — O2 increased to 8 L/min, SpO2 recovered to 97% within 2 min. Remainder of procedure uneventful."}]}'
),
('723d9360-5653-4e8a-a7a2-ca98c473f1b3','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40',null,
'{"summary":"Coronary angiography: LAD 70% mid + RCA 50% proximal stenosis. Medical optimisation preferred after heart team discussion.","physician":"Dr. Anand Bhatt, DM Cardiology, FACC","sections":[{"title":"LV Function","content":"LVEF 58%. Normal systolic function. No regional wall motion abnormality. LVEDP mildly elevated 18 mmHg."},{"title":"Coronary Findings","content":"LAD: 70% discrete mid-segment stenosis, TIMI 3. LCx: Non-obstructive plaques. RCA: 50% proximal, dominant vessel, TIMI 3."},{"title":"Decision","content":"Heart team discussion: Medical optimisation preferred. Statin intensification (Rosuvastatin 40 mg), add Bisoprolol 2.5 mg OD, continue Aspirin 75 mg."},{"title":"Follow-up","content":"Outpatient review 2 weeks with echo. Repeat stress test 3 months."}]}'
),
('d2a5fdf7-f67f-4a9f-b881-fab8cce5b02f','d22ccb0c-2af0-4f3f-83f3-4add96f93436',null,
'{"summary":"PCI to LAD mid: XIENCE DES 3.0x28 mm deployed. TIMI 3 achieved. Patient admitted to CCU on DAPT.","physician":"Dr. Anand Bhatt, DM Cardiology, FACC","sections":[{"title":"Coronary Findings","content":"LAD: Critical 90% mid stenosis TIMI 2. LCx: 40% non-obstructive. RCA normal."},{"title":"Intervention","content":"LAD mid pre-dilated 2.5x15 mm balloon. XIENCE 3.0x28 mm DES at 14 atm. Post-dilated 3.25 mm. OCT confirmed good stent apposition. Final TIMI 3, no residual stenosis."},{"title":"Post-PCI","content":"CCU admission 24 h. DAPT: Aspirin 75 mg OD + Ticagrelor 90 mg BD x12 months. Statin 40 mg. Cardiac rehab referral."}]}'
),
('41cfd644-07d1-4eca-b50c-ef586a1eaed8','bf39a245-3c9c-4464-b83d-d5ccb5140a22',null,
'{"summary":"Right heart catheterization: PVR 9 Wood units, non-reactive to NO — Group 1 PAH confirmed. Refer to PAH specialist.","physician":"Dr. Anand Bhatt, DM Cardiology, FACC","sections":[{"title":"Haemodynamics","content":"RA 12. RV 72/10. PA 71/32/48 mean. PCWP 14. CO 3.8 L/min. PVR 9 Wood units."},{"title":"Vasoreactivity Test","content":"NO 40 ppm administered — sPAP drop less than 10 mmHg. Non-reactive — not a candidate for CCB monotherapy."},{"title":"Diagnosis","content":"Group 1 Pulmonary Arterial Hypertension (PAH) — pre-capillary. NYHA functional class III."},{"title":"Plan","content":"Refer to specialist PAH centre. Initiate ERA + PDE5 inhibitor combination therapy."}]}'
),
('64d8f76d-085c-43b6-88d0-ec12639abc86','103c9497-57d1-40f9-a8a8-fb60c1d13177',null,
'{"summary":"Post-CABG patient — PCI to LCx OM1 performed. SVG-RCA managed medically. Admit overnight.","physician":"Dr. Anand Bhatt, DM Cardiology, FACC","sections":[{"title":"Graft Assessment","content":"LIMA-LAD patent TIMI 3. SVG-OM1 occluded. SVG-RCA patent with 50% graft body stenosis."},{"title":"Native Vessels","content":"Native LAD occluded. LCx OM1 80% stenosis. RCA 70% mid with collaterals from graft."},{"title":"Intervention","content":"PCI to LCx OM1: 2.75x24 mm DES deployed successfully. Final TIMI 3. SVG-RCA managed medically."},{"title":"Plan","content":"Admit overnight. Dual antiplatelet continued. Cardiac rehab. Repeat echo in 3 months."}]}'
)
ON CONFLICT (id) DO NOTHING;

-- ── 8. PROCEDURE IMAGES (27 total — 3 per completed proc) ───
INSERT INTO procedure_images (id, procedure_id, storage_url, annotation_json) VALUES
-- Colonoscopy Suresh Mehta
('0846b8e1-507d-4c61-b343-6a6bf8d4abf6','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','https://placehold.co/640x480/1a5276/ffffff?text=Sigmoid+Polyp+6mm','  {"label":"6 mm sessile polyp sigmoid","finding":"adenoma_suspected","time":"00:08:32","size_mm":6}'::jsonb),
('7bbb8858-ec78-46a1-8097-c912a2251dbf','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','https://placehold.co/640x480/1a5276/ffffff?text=Post+Polypectomy+Site','  {"label":"Post-polypectomy clean base","finding":"haemostasis_confirmed","time":"00:09:15"}'::jsonb),
('1f820ecc-fce3-4250-a0ee-5437da2009c4','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','https://placehold.co/640x480/1a5276/ffffff?text=Cecal+Intubation','  {"label":"Cecal intubation confirmed","finding":"normal","time":"00:04:20"}'::jsonb),
-- Upper GI Priya Chaudhary
('05c0cdf8-f09f-4a60-a7d5-66cc62d37c87','66d3c6ca-ddd4-42f8-b097-1a742bf807f5','https://placehold.co/640x480/922b21/ffffff?text=LA+Grade+B+Oesophagitis','  {"label":"LA Grade B reflux oesophagitis at Z-line","finding":"oesophagitis","time":"00:03:20"}'::jsonb),
('0011e3f5-c121-42d1-be77-7516c6c9a668','66d3c6ca-ddd4-42f8-b097-1a742bf807f5','https://placehold.co/640x480/922b21/ffffff?text=Antral+Nodularity','  {"label":"Antral nodularity — H.pylori gastritis","finding":"gastritis_hp","time":"00:05:55"}'::jsonb),
('364938b9-1e08-4b3f-99dc-e6fadb6ded54','66d3c6ca-ddd4-42f8-b097-1a742bf807f5','https://placehold.co/640x480/922b21/ffffff?text=CLO+Biopsy+Site','  {"label":"CLO biopsy site antrum","finding":"biopsy_taken","time":"00:06:30"}'::jsonb),
-- Colonoscopy Dinesh Bhatt
('3037287b-8827-4567-89cc-79b218fc1e50','089110fd-d8e0-4c9b-ba03-d8c9774dc3de','https://placehold.co/640x480/145a32/ffffff?text=8mm+Descending+Polyp','  {"label":"8 mm sessile polyp descending colon","finding":"adenoma_suspected","time":"00:06:10","size_mm":8}'::jsonb),
('d06ce7d2-63b1-4ac0-b646-b9b0099a5baf','089110fd-d8e0-4c9b-ba03-d8c9774dc3de','https://placehold.co/640x480/145a32/ffffff?text=5mm+Sigmoid+Polyp','  {"label":"5 mm pedunculated polyp sigmoid","finding":"adenoma_suspected","time":"00:09:40","size_mm":5}'::jsonb),
('8e531dfe-99d9-427f-8862-0abcd0a65130','089110fd-d8e0-4c9b-ba03-d8c9774dc3de','https://placehold.co/640x480/145a32/ffffff?text=Post+Polypectomy+x2','  {"label":"Post-polypectomy both sites — haemostasis confirmed","finding":"haemostasis_confirmed","time":"00:14:20"}'::jsonb),
-- ERCP Mohan Agarwal
('17adfc7a-49cd-42c9-9093-374424911fbb','606a4535-e360-4307-b0b3-3189792dda79','https://placehold.co/640x480/784212/ffffff?text=CBD+Stone+on+Cholangiogram','  {"label":"10 mm CBD stone on cholangiogram","finding":"choledocholithiasis","time":"00:08:00"}'::jsonb),
('dbeca75b-55e4-4ac2-8858-094cfafd4ab5','606a4535-e360-4307-b0b3-3189792dda79','https://placehold.co/640x480/784212/ffffff?text=Post+Stone+Extraction','  {"label":"Post-extraction clearance cholangiogram","finding":"duct_clear","time":"00:28:00"}'::jsonb),
('399f04d9-eafb-49bd-bd1a-e354bb7ab725','606a4535-e360-4307-b0b3-3189792dda79','https://placehold.co/640x480/784212/ffffff?text=Sphincterotomy+Site','  {"label":"Endoscopic sphincterotomy — adequate opening","finding":"sphincterotomy_done","time":"00:14:00"}'::jsonb),
-- Bronchoscopy Nirmala Iyer
('1003b9aa-d319-4e18-b9a2-6a17174f3dc3','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','https://placehold.co/640x480/117a65/ffffff?text=RLL+B9+Erythema','  {"label":"RLL B9 mucosal erythema + secretions","finding":"inflammation","time":"00:05:10"}'::jsonb),
('3476027a-8959-48db-b46f-9087c9a60ce3','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','https://placehold.co/640x480/117a65/ffffff?text=BAL+Instillation','  {"label":"BAL instillation site RLL B9","finding":"secretions","time":"00:07:45"}'::jsonb),
('b9dc0ce5-aeeb-4a48-94b0-d3057f586826','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','https://placehold.co/640x480/117a65/ffffff?text=Normal+Carina','  {"label":"Sharp carina — no widening","finding":"normal","time":"00:02:30"}'::jsonb),
-- TBLB Deepak Joshi
('88d46f6c-19ea-4576-8093-5ba9b72ad70e','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','https://placehold.co/640x480/154360/ffffff?text=Cobblestoning+Mucosa','  {"label":"RUL cobblestoning mucosa — sarcoid pattern","finding":"cobblestoning","time":"00:06:20"}'::jsonb),
('4e4a6a3d-46d1-4e40-a3ff-d99bf517369b','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','https://placehold.co/640x480/154360/ffffff?text=Broadened+Carina','  {"label":"Broadened carina — subcarinal adenopathy","finding":"lymphadenopathy","time":"00:03:00"}'::jsonb),
('389d3140-075f-4b8b-ad02-6332bc8e6639','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','https://placehold.co/640x480/154360/ffffff?text=TBLB+Biopsy+Site','  {"label":"TBLB biopsy site RUL","finding":"biopsy_taken","time":"00:10:15"}'::jsonb),
-- Bronchoscopy Rekha Krishnan
('f6509498-8961-4b68-a06a-740f7334feac','120fd93a-aeb5-427e-af56-c6890fe66835','https://placehold.co/640x480/4a235a/ffffff?text=Endobronchial+Lesion+RUL','  {"label":"Friable endobronchial lesion RUL orifice","finding":"suspicious_malignancy","time":"00:04:30"}'::jsonb),
('09067f95-9be9-49e2-9cee-ee1a50aa5b75','120fd93a-aeb5-427e-af56-c6890fe66835','https://placehold.co/640x480/4a235a/ffffff?text=Biopsy+Site+RUL','  {"label":"Post-biopsy RUL lesion with haemostasis","finding":"haemostasis_confirmed","time":"00:09:00"}'::jsonb),
('bfbc1e00-a276-4dc2-9276-ee86f3543e09','120fd93a-aeb5-427e-af56-c6890fe66835','https://placehold.co/640x480/4a235a/ffffff?text=Bronchial+Brush+RUL','  {"label":"Bronchial brush specimen RUL","finding":"brushing_done","time":"00:07:30"}'::jsonb),
-- Coronary angio Vikram Nair
('0b63a504-ee1f-4d4f-a887-f3e28ae8f179','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','https://placehold.co/640x480/6e2f8c/ffffff?text=LAD+70pct+Mid+Stenosis','  {"label":"LAD 70% mid-segment stenosis","finding":"significant_stenosis","time":"00:12:30"}'::jsonb),
('91e08359-30b0-4eae-9ba7-e32d3896c587','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','https://placehold.co/640x480/6e2f8c/ffffff?text=RCA+50pct+Proximal','  {"label":"RCA 50% proximal stenosis dominant","finding":"moderate_stenosis","time":"00:18:05"}'::jsonb),
('6896d189-ad7c-41cd-9273-18226b49dcfa','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','https://placehold.co/640x480/6e2f8c/ffffff?text=LCx+Non-obstructive','  {"label":"LCx non-obstructive irregularities","finding":"mild_disease","time":"00:15:20"}'::jsonb),
-- PCI Harish Gupta
('aa721a90-da91-4200-9d3f-2a8c193f10c6','d22ccb0c-2af0-4f3f-83f3-4add96f93436','https://placehold.co/640x480/922b21/ffffff?text=LAD+Critical+90pct','  {"label":"LAD critical 90% stenosis pre-PCI","finding":"critical_stenosis","time":"00:10:00"}'::jsonb),
('163cf000-4f2d-47a3-92bc-3d2a6a363fd6','d22ccb0c-2af0-4f3f-83f3-4add96f93436','https://placehold.co/640x480/1e8449/ffffff?text=Post-PCI+TIMI3','  {"label":"Post-DES deployment LAD — TIMI 3 flow","finding":"pci_success","time":"00:42:00"}'::jsonb),
('c5fd1c85-c9fe-4916-a09a-49f4f681a920','d22ccb0c-2af0-4f3f-83f3-4add96f93436','https://placehold.co/640x480/1e8449/ffffff?text=OCT+Stent+Apposition','  {"label":"OCT — good stent apposition confirmed","finding":"stent_deployed","time":"00:48:00"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- ── 9. BILLING CODES (2 suggestions per completed procedure = 24 rows) ───
INSERT INTO billing_codes (id, procedure_id, cpt_code, icd_code, description, confidence) VALUES
('6a5db005-bd4d-47d7-b660-3e06d5b929bf','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','45385','Z12.11','Colonoscopy with snare polypectomy',0.96),
('0177d1b3-9d74-4b92-aeb0-1744627177aa','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','45384','K63.5', 'Colonoscopy with removal of polyp — alt code',0.81),
('3fe724b9-3d6a-479c-9368-ec9012d3cd46','66d3c6ca-ddd4-42f8-b097-1a742bf807f5','43239','K21.0', 'Upper GI endoscopy with biopsy — oesophagitis',0.94),
('4213e9e9-ffd4-4bef-a576-b0f898bf7f1d','66d3c6ca-ddd4-42f8-b097-1a742bf807f5','43235','B96.81','Upper GI endoscopy diagnostic — H.pylori',0.78),
('5bda8c75-95e8-4d97-b3c8-711fdab14e4f','089110fd-d8e0-4c9b-ba03-d8c9774dc3de','45385','K92.1', 'Colonoscopy with polypectomy x2',0.93),
('e73849e5-daf2-4caf-acb1-8e1489273397','089110fd-d8e0-4c9b-ba03-d8c9774dc3de','45386','K92.1', 'Colonoscopy with hot snare — descending polyp',0.82),
('5851f723-de1f-4026-b509-9d465b6f259f','606a4535-e360-4307-b0b3-3189792dda79','43264','K80.50','ERCP with stone extraction and sphincterotomy',0.97),
('f40a041a-f256-4ae5-b60a-08a5c36af71d','606a4535-e360-4307-b0b3-3189792dda79','43262','K80.50','ERCP with sphincterotomy — alt code',0.85),
('e262af32-cb24-482c-bf5d-0c5fd6b331df','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','31624','J18.1', 'Bronchoscopy with BAL right lower lobe',0.91),
('17ad96df-8161-4fe8-90d8-a6e207dde894','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','31622','R05.9', 'Bronchoscopy with washing',0.77),
('ebea728c-346b-4a99-8da6-b1737a50b21e','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','31628','J99',   'Bronchoscopy with TBLB — bilateral',0.89),
('ab715c08-6cc9-4a85-bb00-1ac6459d20a2','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','31629','D86.0', 'Bronchoscopy with additional TBLB — sarcoid',0.83),
('989b6513-a5e7-4300-9136-b407b384beda','120fd93a-aeb5-427e-af56-c6890fe66835','31625','C34.10','Bronchoscopy with endobronchial biopsy',0.95),
('efba27da-c790-40df-af40-12552f89eb14','120fd93a-aeb5-427e-af56-c6890fe66835','31623','C34.10','Bronchoscopy with brush biopsy',0.87),
('fcdaabc9-983b-4b1e-baef-7d9c8b420219','a62fd497-cb59-46f6-a4e6-cac928b9f190','31624','B44.1', 'Bronchoscopy with BAL — immunocompromised',0.90),
('f339f4d1-3fe2-4916-813c-abf2c8fa2ddb','a62fd497-cb59-46f6-a4e6-cac928b9f190','31622','B20',   'Bronchoscopy diagnostic — HIV-related PCP risk',0.74),
('d310069e-fb0d-4f24-baca-6b2ad81504a9','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','93458','I25.10','Left heart cath + coronary angiography',0.95),
('241116e5-be8c-4c99-bb31-55856816fe4c','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','93460','I25.10','Right and left heart cath — alt code',0.72),
('dea222eb-a0b6-48b4-ad7c-dc9f8991ee05','d22ccb0c-2af0-4f3f-83f3-4add96f93436','92928','I21.19','PCI with DES single vessel — LAD',0.97),
('e18cc044-20cb-4b0f-91c3-cd99f96836dc','d22ccb0c-2af0-4f3f-83f3-4add96f93436','93458','I21.19','Coronary angiography + PCI — combined',0.88),
('b2a70f5c-6be9-4807-98d1-baa502f1ba8b','bf39a245-3c9c-4464-b83d-d5ccb5140a22','93451','I27.0', 'Right heart catheterization with vasoreactivity',0.96),
('62795b05-7720-4918-8de6-fa59e07bfc83','bf39a245-3c9c-4464-b83d-d5ccb5140a22','93453','I27.0', 'Combined right + left heart cath — alt code',0.71),
('5d9558d0-0c85-47d0-9267-99314ed470d8','103c9497-57d1-40f9-a8a8-fb60c1d13177','93460','I25.10','Right and left heart cath + angiography — CABG assessment',0.93),
('f6ab6b07-c3b6-4a85-b9de-644490a9b1fc','103c9497-57d1-40f9-a8a8-fb60c1d13177','92928','I25.10','PCI single vessel — LCx OM1',0.90)
ON CONFLICT (id) DO NOTHING;

-- ── 10. QUALITY METRICS (one per completed procedure = 12) ──
INSERT INTO quality_metrics (id, procedure_id, score, grade) VALUES
('87dbc8c7-3497-4630-acac-ee91ad006e6f','0d52e4a9-0d16-48aa-99f7-341074b1d3b2', 96,'A'),
('64b2e5c2-4218-4e54-8376-cffeb9ea94d2','66d3c6ca-ddd4-42f8-b097-1a742bf807f5', 94,'A'),
('1eef2c6d-4a1e-4b2a-aae5-9c480194d2bb','089110fd-d8e0-4c9b-ba03-d8c9774dc3de', 91,'A'),
('e43a3ef8-a7ff-4eb5-9f0d-1a875b50d27e','606a4535-e360-4307-b0b3-3189792dda79', 93,'A'),
('953241df-ceb8-48c2-a600-e2431bcc4413','262b8769-3a20-4c6c-aac2-4d6e3f9c9382', 89,'B+'),
('62eb97c9-b8bd-49be-8139-904f1215f538','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb', 87,'B+'),
('515350bb-39a3-4436-900e-85aef3e2fabd','120fd93a-aeb5-427e-af56-c6890fe66835', 85,'B'),
('18dd9ab9-35bd-4d0b-a2a6-5aecdc894c2b','a62fd497-cb59-46f6-a4e6-cac928b9f190', 82,'B'),
('6f77297b-77eb-4cde-9f2e-91886faac5fb','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40', 92,'A'),
('47b3dc7b-10ed-4423-8641-6093cc296a7c','d22ccb0c-2af0-4f3f-83f3-4add96f93436', 95,'A'),
('761a54f3-f767-446e-8d21-814e46809f2a','bf39a245-3c9c-4464-b83d-d5ccb5140a22', 90,'A'),
('a1ebfbde-e545-4a6e-9956-5d6e14e02755','103c9497-57d1-40f9-a8a8-fb60c1d13177', 88,'B+')
ON CONFLICT (id) DO NOTHING;

-- ── 11. MEDICATIONS (55 rows across all active procedures) ──
INSERT INTO medications (id, procedure_id, name, dosage, administered_at) VALUES
-- Colonoscopy Suresh Mehta (proc_01)
('cc444d56-caca-490b-bdc9-464fe723218d','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','Midazolam IV',         '3 mg',      now()-interval'2 hour 55 min'),
('5a3b79fb-f6ad-4e4e-be6e-d3057a239de9','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','Fentanyl IV',          '50 mcg',    now()-interval'2 hour 50 min'),
('19b164d1-99ff-4415-afe1-2328267a15a3','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','Buscopan IV',          '20 mg',     now()-interval'2 hour 40 min'),
-- Upper GI Priya Chaudhary (proc_02)
('a4a8d0b4-3e0d-46a6-b288-8459639c247a','66d3c6ca-ddd4-42f8-b097-1a742bf807f5','Lignocaine spray 10%', '2 puffs',   now()-interval'4 hour 58 min'),
-- Colonoscopy Dinesh Bhatt (proc_03)
('7a29b47c-6602-4544-b8a0-3123319087d8','089110fd-d8e0-4c9b-ba03-d8c9774dc3de','Midazolam IV',         '4 mg',      now()-interval'5 hour 55 min'),
('4e6630b6-29d1-427b-be51-6c04761da7a5','089110fd-d8e0-4c9b-ba03-d8c9774dc3de','Fentanyl IV',          '75 mcg',    now()-interval'5 hour 50 min'),
('7982b3d2-4c1f-4537-b9ee-d2e388e79266','089110fd-d8e0-4c9b-ba03-d8c9774dc3de','Buscopan IV',          '20 mg',     now()-interval'5 hour 45 min'),
-- ERCP Mohan Agarwal (proc_04)
('7d7d3cab-821e-43d3-b81d-145f751b78ab','606a4535-e360-4307-b0b3-3189792dda79','Midazolam IV',         '3 mg',      now()-interval'6 hour 55 min'),
('00f6fdcb-5630-404b-85b2-8ffcf00d50a1','606a4535-e360-4307-b0b3-3189792dda79','Pethidine IV',         '50 mg',     now()-interval'6 hour 50 min'),
('1f7144ce-6f4f-4a77-b50f-49117c2da957','606a4535-e360-4307-b0b3-3189792dda79','Glucagon IV',          '1 mg',      now()-interval'6 hour 30 min'),
('ebdd8d4d-e27e-48a4-bb51-8574dab9ac6f','606a4535-e360-4307-b0b3-3189792dda79','Diclofenac PR',        '100 mg',    now()-interval'7 hour 5 min'),
-- Upper GI bleed in-progress (proc_05)
('97fd8bf5-8907-418b-8170-3bf86e3d1c08','872f01ca-cc00-4f07-ab92-0ea2afcbf478','Midazolam IV',         '2.5 mg',    now()-interval'22 min'),
('4f1f8631-3d97-49de-b9be-1d3a810171b4','872f01ca-cc00-4f07-ab92-0ea2afcbf478','Fentanyl IV',          '50 mcg',    now()-interval'20 min'),
('aaee9f90-3728-4e1a-9506-58775fd55236','872f01ca-cc00-4f07-ab92-0ea2afcbf478','Pantoprazole IV',      '80 mg',     now()-interval'30 min'),
('9a0e7277-273b-46a0-99bd-3258a6842f64','872f01ca-cc00-4f07-ab92-0ea2afcbf478','Ondansetron IV',       '4 mg',      now()-interval'28 min'),
-- ERCP in-progress (proc_06)
('6d78bc11-4421-4442-bb17-92efea01b5ae','6c0654da-06cf-48f1-a0e7-5e6e6b408d63','Midazolam IV',         '2 mg',      now()-interval'33 min'),
('23183984-1b48-4b76-aff1-434511ba9c8f','6c0654da-06cf-48f1-a0e7-5e6e6b408d63','Fentanyl IV',          '50 mcg',    now()-interval'32 min'),
('1ad60f05-a205-49fa-a11b-515564736fbb','6c0654da-06cf-48f1-a0e7-5e6e6b408d63','Glucagon IV',          '0.5 mg',    now()-interval'25 min'),
('c12ac39a-5de1-4fea-9b4d-04f5c77f5e55','6c0654da-06cf-48f1-a0e7-5e6e6b408d63','Diclofenac PR',        '100 mg',    now()-interval'38 min'),
-- Colonoscopy in-progress (proc_07)
('5945ddb3-0a88-4c8d-b519-02d31d02b615','33d066eb-94ee-425c-8169-a965593f6af3','Midazolam IV',         '3 mg',      now()-interval'16 min'),
('40e4b187-3dff-4c31-9b42-c3cc120ebef3','33d066eb-94ee-425c-8169-a965593f6af3','Fentanyl IV',          '50 mcg',    now()-interval'15 min'),
-- Dysphagia UGI in-progress (proc_08)
('f6e14e77-e543-4666-8afa-d6e24a2095f0','75e78f49-4890-4efe-ab2c-e967dcf844be','Midazolam IV',         '3 mg',      now()-interval'10 min'),
('bcee1a5d-81a2-4ced-a9a6-7279d142de30','75e78f49-4890-4efe-ab2c-e967dcf844be','Fentanyl IV',          '50 mcg',    now()-interval'8 min'),
-- Bronchoscopy Nirmala Iyer (proc_13)
('afc243c6-2e32-415f-8cc6-268de59cbbd8','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','Lignocaine 4% neb',   '4 mL',      now()-interval'3 hour 58 min'),
('fa9228e9-4327-46b1-ab7f-45e68a11c466','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','Midazolam IV',         '2 mg',      now()-interval'3 hour 52 min'),
('3ff1a377-d2b3-4cbf-8703-b035260e79fa','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','Fentanyl IV',          '50 mcg',    now()-interval'3 hour 50 min'),
-- TBLB Deepak Joshi (proc_14)
('cd5c0294-c3f1-4632-b1cf-79d7aa749e7f','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','Lignocaine 4% neb',   '4 mL',      now()-interval'5 hour 58 min'),
('0cec8c8c-941f-4697-a93c-010db3e0cb27','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','Midazolam IV',         '3 mg',      now()-interval'5 hour 52 min'),
('725bb016-e0f2-40c0-82a9-341004b9ae1b','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','Fentanyl IV',          '75 mcg',    now()-interval'5 hour 50 min'),
('2dba5d39-339e-4191-9b40-52a1d6a0c18e','2d6ad3d7-e385-49da-86bb-4d209e2c8fdb','Atropine IM',          '0.6 mg',    now()-interval'6 hour 5 min'),
-- Bronchoscopy Rekha Krishnan (proc_15)
('3ff7e725-9ff1-454f-ba76-f9e3d996e786','120fd93a-aeb5-427e-af56-c6890fe66835','Lignocaine 4% neb',   '4 mL',      now()-interval'4 hour 58 min'),
('c12002db-9594-43af-8d95-138754ce6ead','120fd93a-aeb5-427e-af56-c6890fe66835','Midazolam IV',         '2 mg',      now()-interval'4 hour 52 min'),
('eba95dec-570f-4088-a69c-8bd55382824e','120fd93a-aeb5-427e-af56-c6890fe66835','Fentanyl IV',          '50 mcg',    now()-interval'4 hour 50 min'),
('0f30e3aa-ad57-41b7-ad1b-8582e07315a5','120fd93a-aeb5-427e-af56-c6890fe66835','Ice-cold saline',      '100 mL lavage', now()-interval'4 hour 10 min'),
-- BAL immunocompromised (proc_16)
('b075d24c-9710-4348-b42e-584120b5c179','a62fd497-cb59-46f6-a4e6-cac928b9f190','Propofol IV',          '100 mg',    now()-interval'7 hour 52 min'),
('6fe5985f-671e-4980-bafb-f1e048a57e6e','a62fd497-cb59-46f6-a4e6-cac928b9f190','Fentanyl IV',          '50 mcg',    now()-interval'7 hour 50 min'),
('f9bfd10b-c358-42f4-bf54-3f43ba1ea27e','a62fd497-cb59-46f6-a4e6-cac928b9f190','Lignocaine 4% neb',   '4 mL',      now()-interval'7 hour 58 min'),
-- Bronchoscopy in-progress (proc_17)
('1f7d41d4-93a0-4fdd-97c0-71b4c197bb99','3e854f4c-e9c7-4810-a56a-8a1e46234ecb','Lignocaine 4% neb',   '4 mL',      now()-interval'33 min'),
('e8fe0119-3d84-4727-ad89-3f96eec6fd5e','3e854f4c-e9c7-4810-a56a-8a1e46234ecb','Midazolam IV',         '3 mg',      now()-interval'27 min'),
('2407d693-86ff-4f8e-bc19-ad8894f311ff','3e854f4c-e9c7-4810-a56a-8a1e46234ecb','Fentanyl IV',          '75 mcg',    now()-interval'25 min'),
-- Repeat bronch TB (proc_18)
('ebc34798-607a-4138-b1cb-a7ed4f2d59ae','3535e748-cc1d-4e3b-b782-5807139dbe29','Lignocaine 4% neb',   '4 mL',      now()-interval'18 min'),
('00ed7181-940b-4811-8954-6ae1f47a4028','3535e748-cc1d-4e3b-b782-5807139dbe29','Midazolam IV',         '2 mg',      now()-interval'12 min'),
('e1d1a43f-f394-47a7-b23b-748e046b0697','3535e748-cc1d-4e3b-b782-5807139dbe29','Fentanyl IV',          '50 mcg',    now()-interval'10 min'),
-- Coronary angio Vikram Nair (proc_25)
('5a6c22e7-0c86-45d1-9443-f5482c3e189f','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','Heparin IV',           '5000 U',    now()-interval'4 hour 55 min'),
('5539b475-adf3-4f2a-ba58-26a1a1e60cde','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','Bisoprolol IV',        '2.5 mg',    now()-interval'4 hour 45 min'),
('bba63c41-92a7-48f2-9657-4206182654ce','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','GTN sublingual',       '0.5 mg',    now()-interval'4 hour 30 min'),
-- PCI NSTEMI Harish Gupta (proc_26)
('4a31b2ff-56d5-404f-9b53-59229d991d26','d22ccb0c-2af0-4f3f-83f3-4add96f93436','Heparin IV',           '8000 U',    now()-interval'2 hour 55 min'),
('48399d58-e798-4877-8cd8-048a8205e57f','d22ccb0c-2af0-4f3f-83f3-4add96f93436','Aspirin',              '300 mg',    now()-interval'3 hour 10 min'),
('f1054f44-6b79-46cb-8b9f-3683525c9f96','d22ccb0c-2af0-4f3f-83f3-4add96f93436','Ticagrelor',           '180 mg loading', now()-interval'3 hour 5 min'),
('5d2587a3-4c80-46d7-8a8b-5520e6310a83','d22ccb0c-2af0-4f3f-83f3-4add96f93436','GTN IC',               '200 mcg',   now()-interval'2 hour 20 min'),
-- Right heart cath (proc_27)
('d39145dd-3370-42fc-ae71-45ccf15c6533','bf39a245-3c9c-4464-b83d-d5ccb5140a22','Heparin IV',           '3000 U',    now()-interval'6 hour 55 min'),
('ed23b326-b4cc-4a97-b065-50c14d9c0221','bf39a245-3c9c-4464-b83d-d5ccb5140a22','Midazolam IV',         '1 mg',      now()-interval'6 hour 52 min'),
-- Post-CABG angio (proc_28)
('84fb714a-21fd-4c08-9957-d30d9518d6c3','103c9497-57d1-40f9-a8a8-fb60c1d13177','Heparin IV',           '7000 U',    now()-interval'8 hour 55 min'),
('a6b5cc90-fc32-49df-adbf-ff1b29b8111b','103c9497-57d1-40f9-a8a8-fb60c1d13177','GTN IC',               '200 mcg',   now()-interval'8 hour 20 min'),
('4ccfedcf-1d7e-4994-b104-c3d5df69580a','103c9497-57d1-40f9-a8a8-fb60c1d13177','Protamine IV',         '30 mg',     now()-interval'7 hour 50 min'),
-- PCI in-progress (proc_30)
('a6e1fd3a-0034-4fc5-814c-24e80ba1222c','f246e2af-df63-4397-8871-e1197a4a30a0','Heparin IV',           '8000 U',    now()-interval'50 min'),
('2c2ead81-fcf8-4936-a622-79f22b511ca7','f246e2af-df63-4397-8871-e1197a4a30a0','Aspirin',              '300 mg',    now()-interval'65 min'),
('c6ecc529-0ee5-4eb6-b6f5-133a8cc66767','f246e2af-df63-4397-8871-e1197a4a30a0','Ticagrelor',           '180 mg loading', now()-interval'60 min'),
('8e180484-6495-4907-932e-5f5e2948896b','f246e2af-df63-4397-8871-e1197a4a30a0','GTN IC',               '200 mcg',   now()-interval'20 min')
ON CONFLICT (id) DO NOTHING;

-- ── 12. EQUIPMENT (9 — 3 per specialty) ─────────────────────
INSERT INTO equipment (id, org_id, specialty_id, name, serial_number, status, created_at) VALUES
('9ff673be-0385-455d-9ba9-eb97a7087e9c','6b4233ed-0d17-461d-b369-57a2ace13803','4bdfa8ab-e4ea-4232-8271-bbbeef8dbb9b',   'Olympus Colonoscope CF-HQ190L',   'OLY-CF-HQ190L-001',   'available',   now()-interval'90 day'),
('2640557d-f183-4c3d-85fa-923a683687b9','6b4233ed-0d17-461d-b369-57a2ace13803','4bdfa8ab-e4ea-4232-8271-bbbeef8dbb9b',   'Olympus Gastroscope GIF-HQ290',   'OLY-GIF-HQ290-002',   'in_use',      now()-interval'75 day'),
('d3644332-c04b-4b11-a09b-9fbc207deb38','6b4233ed-0d17-461d-b369-57a2ace13803','4bdfa8ab-e4ea-4232-8271-bbbeef8dbb9b',   'Fujifilm Colonoscope EC-760ZP-V', 'FUJ-EC760ZP-003',     'available',   now()-interval'60 day'),
('1b23c21b-471f-4437-b069-4e45a2225541','6b4233ed-0d17-461d-b369-57a2ace13803','abfe5b77-e189-493e-a033-72db291cb004', 'Olympus Bronchoscope BF-P190',    'OLY-BF-P190-001',     'in_use',      now()-interval'80 day'),
('0f5c6a92-b50a-4737-957f-194de61bc6b1','6b4233ed-0d17-461d-b369-57a2ace13803','abfe5b77-e189-493e-a033-72db291cb004', 'Olympus Bronchoscope BF-1TH190',  'OLY-BF1TH190-002',    'maintenance', now()-interval'50 day'),
('aa782d50-3bf2-487f-a755-beb9fd8c8fb1','6b4233ed-0d17-461d-b369-57a2ace13803','abfe5b77-e189-493e-a033-72db291cb004', 'Karl Storz EBUS Processor',       'KST-EBUS-003',        'available',   now()-interval'40 day'),
('61a60449-3351-475f-be09-e6fef065f8ff','6b4233ed-0d17-461d-b369-57a2ace13803','b80dd167-94f3-4ecd-9410-0adf69687837', 'GE Innova 3100 Cath Lab System',  'GE-INV3100-001',      'in_use',      now()-interval'120 day'),
('1baa036c-7398-4e0d-82ae-90fe37ee498b','6b4233ed-0d17-461d-b369-57a2ace13803','b80dd167-94f3-4ecd-9410-0adf69687837', 'Philips EPIQ CVx Echo System',    'PHI-EPIQCVX-002',     'available',   now()-interval'100 day'),
('839a718b-6f0d-4b1c-b84f-e26a41f55257','6b4233ed-0d17-461d-b369-57a2ace13803','b80dd167-94f3-4ecd-9410-0adf69687837', 'Mennen Haemodynamic Monitor',     'MEN-HAEM-003',        'in_use',      now()-interval'95 day')
ON CONFLICT (id) DO NOTHING;

-- ── 13. CONSENTS (45 — one per patient, mixed status) ───────
INSERT INTO consents (id, patient_id, pdf_url, status, signed_at) VALUES
('0c4d0bb6-6539-4ede-b4b9-e30738e62ea7','eb79711f-3795-4a27-9a83-ca1d56655d91',null,'Signed',  now()-interval'3 hour 30 min'),
('0a7ff3d9-03c6-47e9-a6e0-641bcb59d073','515b82b3-c891-44df-89f9-5af079671b11',null,'Signed',  now()-interval'45 min'),
('e20efb08-9e13-4b73-9dab-078bd1fb7659','a6bf1d03-8dd7-453f-b6ae-91164b374507',null,'Pending', null),
('45bf5487-7bf8-4339-ae9a-ed3b04b54089','5ddd29ed-e57f-4206-940f-c52ce1a5d2ff',null,'Signed',  now()-interval'5 hour'),
('e91cb2e4-ef63-4110-a15e-54e4398bc1c2','d1d2f28a-8f77-4ed0-b917-cb1f88ffa888',null,'Signed',  now()-interval'7 hour'),
('53b217a2-adcf-4bce-90b0-793f06297113','421b13df-0296-4fda-8c7b-434ef0cd04d7',null,'Pending', null),
('1060a05a-b6e3-48e3-abc6-0c3e6a277023','a25ba225-7e5b-4db3-827d-4e1d2fe07208',null,'Signed',  now()-interval'6 hour'),
('27d62543-6ecd-42c9-b7a4-3156c803878a','c55849a6-26de-4c80-8a7a-650de81d0f61',null,'Pending', null),
('c26cb348-1181-4c50-b00e-99cce519764b','b8caf07f-9485-4383-a18e-e170e741515d',null,'Signed',  now()-interval'40 min'),
('dae9f694-5143-47ff-989d-642157248742','8d3b5425-0185-479b-860b-3aec829496aa',null,'Signed',  now()-interval'25 min'),
('0dadf15f-70e7-4fa4-8249-af23edee9183','e1c040ad-be3c-441a-9597-0c05e45c29fe',null,'Signed',  now()-interval'18 min'),
('802359da-d5c6-411c-84b6-05fa5949e033','1d058008-76aa-4ce8-9832-e2a8de0f5c2f',null,'Pending', null),
('7ce44d2d-59e7-40bb-bdc3-c02b988b6e2f','3e48bf4d-dc79-4a4c-a778-f28dc660536d',null,'Pending', null),
('56217401-c2e8-4113-a3cf-31f7f4d2b27b','a66d3755-cc1f-49fa-ac1c-d4278b8d94e3',null,'Pending', null),
('98aa960e-1724-4e2d-a162-c474025da44a','ebd836dc-9146-41b0-9d29-e2fdb066a427',null,'Pending', null),
('d1cb5680-cef0-4f78-83e1-4efbd7fa69d0','86de8c08-a730-4fd6-a4e5-a74a9a5281ed',null,'Signed',  now()-interval'4 hour 30 min'),
('f4b2d945-10e5-4c61-af45-10c4d2b3a4a6','fdd4365b-f691-44c5-b7e7-b3d4a414329e',null,'Signed',  now()-interval'6 hour'),
('59ab619d-cf83-4f0e-9d5f-1104a9bf2d69','737b6e2f-29c6-4618-9797-dbac55eb42c0',null,'Pending', null),
('d6779391-10c7-4839-8899-7da66059bc08','5afcec16-69a1-4095-8098-d31e99a3c5ba',null,'Signed',  now()-interval'4 hour'),
('9a7bba4d-8974-4930-89c6-c7e3a507a761','d11e6534-95b9-4c5b-8dbb-5e34045799d9',null,'Signed',  now()-interval'25 min'),
('1c13c065-18f6-4378-8d99-703946f82030','07e31f3d-bdae-4d17-bd83-9c4fc53d4151',null,'Pending', null),
('b803b219-2547-4455-a487-4a241cd6235f','287b134f-0c05-44ce-8944-ae3f2f3e990d',null,'Signed',  now()-interval'8 hour'),
('87225af0-738f-4f56-aaf1-52017fc9438b','a7e1ba3c-d10a-4e7a-b3cb-e8028f9babf8',null,'Pending', null),
('d3ac2882-32d2-4442-91ad-b112bbef16e2','81c667be-7ac7-44f3-9b2b-d9d66d4d2bc6',null,'Signed',  now()-interval'25 min'),
('d9f3d59c-5b58-4765-a34c-0d1b60a9dfb7','d5e0ea0a-0e4e-441a-9bd5-e96cd26fc91c',null,'Pending', null),
('3ba72423-45b6-44f2-a98b-ef65fa212a81','1202a7fc-849d-4b4a-92d5-87ab73da9d79',null,'Pending', null),
('3e9fe654-c328-43d5-b45f-d6fe1f851f5e','2110630a-1ada-47aa-ae1d-ff7a461f1fe3',null,'Signed',  now()-interval'45 min'),
('8545095f-de47-40d7-a556-6c485a97efa9','3882d273-5071-403b-9e71-9fde96f10ebf',null,'Pending', null),
('a1240f9e-33db-4a96-9725-454bead40a65','358e8160-98b8-4076-ad0f-ffc6458e4de7',null,'Pending', null),
('e304da4e-4602-426f-bd0e-babfed9fd2e7','20451d64-c490-4424-b8fd-29b4f050ce29',null,'Pending', null),
('dd89ae96-5659-403d-90fe-f6a55770fba3','7f3f007c-e19d-4b4e-898f-608cc1de9437',null,'Signed',  now()-interval'5 hour 30 min'),
('a8dfea69-74f4-495d-b684-3a3fa83d44c9','59402a8a-467e-4081-8e84-68a245c5452e',null,'Pending', null),
('5b64dd5f-d6e6-4754-8c0d-ac212f2b49d7','95326ea3-84ac-4044-ade4-f6bd34fb78a0',null,'Signed',  now()-interval'3 hour'),
('b88dc1a5-eb7c-4399-8e5d-07a737e4f835','78f6f779-4d36-4a3a-8f63-6e65ce37ba23',null,'Signed',  now()-interval'55 min'),
('92b4d1d8-4f1a-495b-a193-95fae88e4333','709bad1b-7921-4c2d-a9a3-f5a6efa98d65',null,'Signed',  now()-interval'6 hour'),
('30e6759d-9f9d-42b3-8f66-1304c99ecad1','d92dfc1f-792e-45cb-8fc1-28508a9e51b2',null,'Signed',  now()-interval'25 min'),
('23b3548a-d65c-451a-a71b-cf319ab052c5','f2e1ecd0-4aea-41f2-a1db-1390bb7c849b',null,'Pending', null),
('8baae26f-526b-4fcd-b8a8-16780d39c0b1','02dc26e9-7b36-422a-97de-16a96ae2fabc',null,'Signed',  now()-interval'35 min'),
('69bc71c3-b999-4841-ba55-df430e7b4788','2a04d908-719a-4477-89e5-d92c8b718c62',null,'Pending', null),
('8e92b234-4fa6-449a-b0df-531b62f2c677','8bd1dd60-0aa8-4505-8cb3-75b323d00278',null,'Pending', null),
('efb794b1-657c-499d-98a3-b48dd5ff794c','5885a71c-2009-47aa-b0cd-b0cde45f6b8d',null,'Pending', null),
('8690184e-f5d1-485f-8a8e-4b0137ade453','9580bad6-8f1f-45bb-86c7-f2137b666bb3',null,'Pending', null),
('67ab38d4-f336-4e5d-b3b1-798bff6a41ea','7f874b47-f2fe-4e73-8537-1c644a924417',null,'Pending', null),
('f4a73891-be83-4093-83ea-3403c4998a42','5256e8ad-7ad0-4a7a-973e-53238026c8d6',null,'Pending', null),
('3c008e1c-6cf8-48e0-873a-42dca594b8f6','d20c010a-4bd7-483c-b667-fb1934c853cb',null,'Pending', null)
ON CONFLICT (id) DO NOTHING;

-- ── 14. COMPLIANCE RECORDS (6) ──────────────────────────────
INSERT INTO compliance_records (id, org_id, report_type, status, created_at) VALUES
('8f605a6b-d4a9-4115-bc7d-a442c6eb64e1','6b4233ed-0d17-461d-b369-57a2ace13803','Daily Safety Checklist — GI Suite 1 & 2',         'closed', now()-interval'1 day'),
('329c54d1-65f0-4218-8903-bd6aa17e17ff','6b4233ed-0d17-461d-b369-57a2ace13803','Daily Safety Checklist — Cath Lab A & B',          'closed', now()-interval'1 day'),
('b016c135-8b78-4a03-b67a-257dd6c83614','6b4233ed-0d17-461d-b369-57a2ace13803','Procedure Documentation Audit — GI Dept',          'open',   now()-interval'6 hour'),
('da4cffc6-6218-45e7-9287-394890efe360','6b4233ed-0d17-461d-b369-57a2ace13803','Equipment Sterilisation Log — Bronchoscopes',      'closed', now()-interval'12 hour'),
('94c0d853-1e39-4bec-96d5-82c3ff4f823a','6b4233ed-0d17-461d-b369-57a2ace13803','NABH Internal Audit Q1 2026 — Documentation',      'open',   now()-interval'2 day'),
('473851a4-4a3d-4e1f-97d8-954911997ca1','6b4233ed-0d17-461d-b369-57a2ace13803','Infection Control Monthly Report — March 2026',    'closed', now()-interval'3 day')
ON CONFLICT (id) DO NOTHING;

-- ── 15. STAFF ASSIGNMENTS (15 — key procedures) ─────────────
INSERT INTO staff_assignments (id, org_id, procedure_id, user_id, role, assigned_at) VALUES
('cf7e8009-000e-4f56-8a7d-bae64acffeee','6b4233ed-0d17-461d-b369-57a2ace13803','0d52e4a9-0d16-48aa-99f7-341074b1d3b2',null,'Attending Gastroenterologist — Dr. Ramesh Patel',    now()-interval'3 hour 5 min'),
('a360141f-d69a-4c65-8d4e-d25c82b4c28d','6b4233ed-0d17-461d-b369-57a2ace13803','0d52e4a9-0d16-48aa-99f7-341074b1d3b2',null,'GI Nurse — Sr. Kavya Menon',                         now()-interval'3 hour 4 min'),
('3daf8e68-0ff4-42c2-83a4-9eeac40145b8','6b4233ed-0d17-461d-b369-57a2ace13803','0d52e4a9-0d16-48aa-99f7-341074b1d3b2',null,'Anaesthesia Resident — Dr. Pooja Iyer',              now()-interval'3 hour 2 min'),
('3b3e87a4-e195-4098-8f1b-372bdeb40841','6b4233ed-0d17-461d-b369-57a2ace13803','606a4535-e360-4307-b0b3-3189792dda79',null,'Attending Gastroenterologist — Dr. Ramesh Patel',    now()-interval'7 hour 5 min'),
('80478351-8252-48c3-a717-2b0e69441b1f','6b4233ed-0d17-461d-b369-57a2ace13803','606a4535-e360-4307-b0b3-3189792dda79',null,'ERCP Nurse — Sr. Divya Shah',                        now()-interval'7 hour 4 min'),
('396007a7-4033-49dc-814a-4b001f2d008b','6b4233ed-0d17-461d-b369-57a2ace13803','262b8769-3a20-4c6c-aac2-4d6e3f9c9382',null,'Attending Pulmonologist — Dr. Sunil Krishnaswamy',   now()-interval'4 hour 5 min'),
('2ea85b9e-4336-4c90-8d18-7c122cb21475','6b4233ed-0d17-461d-b369-57a2ace13803','262b8769-3a20-4c6c-aac2-4d6e3f9c9382',null,'Bronchoscopy Nurse — Sr. Ananya Pillai',             now()-interval'4 hour 4 min'),
('6a80a11c-def6-4e26-8aba-12bc1ece0945','6b4233ed-0d17-461d-b369-57a2ace13803','120fd93a-aeb5-427e-af56-c6890fe66835',null,'Attending Pulmonologist — Dr. Sunil Krishnaswamy',   now()-interval'5 hour 5 min'),
('68e5cc6e-9477-414c-854a-03971ac97f15','6b4233ed-0d17-461d-b369-57a2ace13803','120fd93a-aeb5-427e-af56-c6890fe66835',null,'Bronchoscopy Nurse — Sr. Ananya Pillai',             now()-interval'5 hour 4 min'),
('c7f73f0d-ecf5-4806-afc3-3086e6acec17','6b4233ed-0d17-461d-b369-57a2ace13803','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40',null,'Interventional Cardiologist — Dr. Anand Bhatt',      now()-interval'5 hour 5 min'),
('bd044841-f8d3-4258-9a37-f5c811bb8559','6b4233ed-0d17-461d-b369-57a2ace13803','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40',null,'Cath Lab Scrub Tech — Sr. Vishal Rao',               now()-interval'5 hour 4 min'),
('a786fe3f-6761-4785-a6ca-487668237d9e','6b4233ed-0d17-461d-b369-57a2ace13803','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40',null,'Cath Lab Circulator RN — Sr. Prachi Joshi',          now()-interval'5 hour 3 min'),
('4ba58a97-24ae-4b08-ad43-46ed8b51b5ab','6b4233ed-0d17-461d-b369-57a2ace13803','d22ccb0c-2af0-4f3f-83f3-4add96f93436',null,'Interventional Cardiologist — Dr. Anand Bhatt',      now()-interval'3 hour 5 min'),
('3d6358fb-c9ee-40da-a7fd-9e73cd6fdb4f','6b4233ed-0d17-461d-b369-57a2ace13803','d22ccb0c-2af0-4f3f-83f3-4add96f93436',null,'Cath Lab Scrub Tech — Sr. Vishal Rao',               now()-interval'3 hour 4 min'),
('2ae14135-cbf4-489b-9cdd-6bd1d9bca2b9','6b4233ed-0d17-461d-b369-57a2ace13803','f246e2af-df63-4397-8871-e1197a4a30a0',null,'Interventional Cardiologist — Dr. Anand Bhatt',      now()-interval'58 min')
ON CONFLICT (id) DO NOTHING;

-- ── 16. DEVICE DATA (12 — IoT vitals during active procs) ───
INSERT INTO device_data (id, org_id, procedure_id, device_name, metric_type, metric_value, captured_at) VALUES
('79119d47-342d-4c27-98f2-59f12c6e9dfa','6b4233ed-0d17-461d-b369-57a2ace13803','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','Capnography CM-1200',    'ETCO2', '{"value":42,"unit":"mmHg","status":"normal"}'::jsonb,      now()-interval'2 hour 45 min'),
('13534525-fea0-4116-ae77-cf56172ab774','6b4233ed-0d17-461d-b369-57a2ace13803','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','Nellcor Pulse Oximeter', 'SpO2',  '{"value":98,"unit":"%","status":"normal"}'::jsonb,         now()-interval'2 hour 44 min'),
('e5a3e816-2253-4a01-b86f-52c623f00cdc','6b4233ed-0d17-461d-b369-57a2ace13803','872f01ca-cc00-4f07-ab92-0ea2afcbf478','Nellcor Pulse Oximeter', 'SpO2',  '{"value":97,"unit":"%","status":"normal"}'::jsonb,         now()-interval'20 min'),
('4e9c230e-034e-4ef9-9833-9b430fa51fcb','6b4233ed-0d17-461d-b369-57a2ace13803','872f01ca-cc00-4f07-ab92-0ea2afcbf478','Mindray Monitor',        'BP',    '{"systolic":108,"diastolic":62,"map":77,"unit":"mmHg"}'::jsonb, now()-interval'18 min'),
('945ebbae-9484-40a9-b946-98b4450ff9c1','6b4233ed-0d17-461d-b369-57a2ace13803','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','Nellcor Pulse Oximeter', 'SpO2',  '{"value":96,"unit":"%","status":"normal"}'::jsonb,         now()-interval'3 hour 40 min'),
('6e960b2e-4943-4973-a050-718d4f7bdf76','6b4233ed-0d17-461d-b369-57a2ace13803','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','Capnography CM-1200',    'ETCO2', '{"value":46,"unit":"mmHg","status":"monitor"}'::jsonb,     now()-interval'3 hour 35 min'),
('68536e40-c43e-45f8-b5e7-e07938c2ed1e','6b4233ed-0d17-461d-b369-57a2ace13803','a62fd497-cb59-46f6-a4e6-cac928b9f190','Nellcor Pulse Oximeter', 'SpO2',  '{"value":90,"unit":"%","status":"alert","event":"transient_desaturation"}'::jsonb, now()-interval'7 hour 30 min'),
('fed0b56a-c786-4a0d-bcea-c315b077fcee','6b4233ed-0d17-461d-b369-57a2ace13803','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','Mennen Haemodynamic',    'BP',    '{"systolic":138,"diastolic":82,"map":101,"unit":"mmHg"}'::jsonb, now()-interval'4 hour 50 min'),
('d3e83b66-bf68-4a47-8f5a-8671662359c9','6b4233ed-0d17-461d-b369-57a2ace13803','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','Mennen Haemodynamic',    'HR',    '{"value":72,"unit":"bpm","rhythm":"SR"}'::jsonb,           now()-interval'4 hour 45 min'),
('9ffd43ab-cf52-470e-a043-d2a1e159f808','6b4233ed-0d17-461d-b369-57a2ace13803','d22ccb0c-2af0-4f3f-83f3-4add96f93436','Mennen Haemodynamic',    'BP',    '{"systolic":142,"diastolic":88,"map":106,"unit":"mmHg"}'::jsonb, now()-interval'2 hour 50 min'),
('81753f0e-f3a0-4d31-8b90-9ccce5de968b','6b4233ed-0d17-461d-b369-57a2ace13803','f246e2af-df63-4397-8871-e1197a4a30a0','Mennen Haemodynamic',    'BP',    '{"systolic":118,"diastolic":76,"map":90,"unit":"mmHg"}'::jsonb, now()-interval'45 min'),
('402ce9e7-1175-4d4f-af0f-662f3d045ec2','6b4233ed-0d17-461d-b369-57a2ace13803','f246e2af-df63-4397-8871-e1197a4a30a0','Mennen Haemodynamic',    'HR',    '{"value":104,"unit":"bpm","rhythm":"SR","note":"tachycardia_NSTEMI"}'::jsonb, now()-interval'40 min')
ON CONFLICT (id) DO NOTHING;

-- ── 17. RESEARCH DATA (6) ────────────────────────────────────
INSERT INTO research_data (id, org_id, procedure_id, title, category, payload, created_at) VALUES
('87a79987-dccd-4382-9cc6-6bcf579ffb44','6b4233ed-0d17-461d-b369-57a2ace13803','0d52e4a9-0d16-48aa-99f7-341074b1d3b2','Colorectal Polyp Detection Cohort Gujarat 2026',   'Outcomes', '{"arm":"screening","polyp_size_mm":6,"paris_class":"0-Is","histology":"pending","follow_up_days":365,"smoking":"No","bmi":24.1}'::jsonb,        now()-interval'2 hour'),
('c28da087-f826-4677-8fc8-5ff48e97bf8f','6b4233ed-0d17-461d-b369-57a2ace13803','262b8769-3a20-4c6c-aac2-4d6e3f9c9382','BAL Diagnostic Yield — Pulmonology Multispeciality hospital Q1 2026','Quality',  '{"sample_vol_instilled_ml":60,"sample_vol_recovered_ml":35,"recovery_pct":58,"afb_sent":true,"culture_sent":true,"cytology_sent":true}'::jsonb, now()-interval'3 hour'),
('b83afc4c-a425-486b-8d9a-bbaab01da1ae','6b4233ed-0d17-461d-b369-57a2ace13803','120fd93a-aeb5-427e-af56-c6890fe66835','Endobronchial Biopsy Yield Lung Malignancy India', 'Outcomes', '{"lesion_type":"endobronchial","biopsy_pieces":4,"brushing_done":true,"urgent_histo":true,"clinical_suspicion":"squamous_cell"}'::jsonb,         now()-interval'4 hour'),
('8ea5123e-f154-4d19-8d24-d8896320f851','6b4233ed-0d17-461d-b369-57a2ace13803','ccf8f7de-ab4f-46be-b4c7-1fc147cd0f40','Radial Access Coronary Angiography Registry Multispeciality hospital','Safety',  '{"access":"right_radial","contrast_ml":95,"fluoro_min":8,"radiation_dose_mgy":350,"outcome":"discharge_same_day","tr_band":true}'::jsonb, now()-interval'4 hour'),
('24e79558-56c0-489a-bbda-aff5ff8b75d2','6b4233ed-0d17-461d-b369-57a2ace13803','d22ccb0c-2af0-4f3f-83f3-4add96f93436','NSTEMI PCI Outcomes DES Registry India 2025-26',  'Outcomes', '{"lesion":"LAD_mid","stent":"XIENCE_3x28","post_dilated":true,"oct_confirmed":true,"timi_pre":2,"timi_post":3,"dapt_initiated":true}'::jsonb, now()-interval'2 hour'),
('8e1722dc-5a50-4678-b237-58fafbd82e07','6b4233ed-0d17-461d-b369-57a2ace13803','bf39a245-3c9c-4464-b83d-d5ccb5140a22','Pulmonary Hypertension Haemodynamic Registry India','Outcomes','{"pvr_wood_units":9,"pcwp":14,"co_litres":3.8,"vasoreactivity_test":"NO_40ppm","reactive":false,"group":"1_PAH","nyha":"III"}'::jsonb, now()-interval'6 hour')
ON CONFLICT (id) DO NOTHING;

-- ── 18. NOTIFICATIONS (10) ───────────────────────────────────
INSERT INTO notifications (id, org_id, user_id, title, message, status) VALUES
('0158b71f-9c70-40bf-9837-6c43076e1ec5','6b4233ed-0d17-461d-b369-57a2ace13803',null,'Morning procedure queue ready',         '45 procedures scheduled over 3 days. Today: 15 procedures across GI, Pulm and Cath Lab. 8 consents pending.', 'unread'),
('2fe9a6d0-e420-424c-9f3c-ea10654874d5','6b4233ed-0d17-461d-b369-57a2ace13803',null,'8 consents pending signature',           'Patients: Rajan Patel (GI-10290), Lata Verma (GI-10293), Sunita Jain (GI-10295) and 5 others. Please follow up before procedure start.', 'unread'),
('25f47d60-9e6e-4223-b95d-dc62e58c3d03','6b4233ed-0d17-461d-b369-57a2ace13803',null,'BAL report ready for review',            'Bronchoscopy BAL report for Nirmala Iyer (PUL-22701) ready for Dr. Krishnaswamy sign-off.', 'unread'),
('7f03b4b0-55b6-4af7-9c1b-b5d1627210cc','6b4233ed-0d17-461d-b369-57a2ace13803',null,'Urgent histopathology — Rekha Krishnan','Endobronchial biopsy from Rekha Krishnan (PUL-22704) marked urgent. Pathology lab notified. Expect results 48 h.', 'unread'),
('d9839c63-2fa5-4023-bffc-cf9d55086c2a','6b4233ed-0d17-461d-b369-57a2ace13803',null,'PCI NSTEMI in progress — Ajay Singh',   'Harish Gupta (CAR-33003) PCI LAD DES procedure completed. Admitted CCU. | Ajay Singh (CAR-33004) NSTEMI PCI ongoing Cath Lab A — 55 min elapsed.', 'read'),
('201fe23c-2ac0-42d1-b695-1651b5a02ea7','6b4233ed-0d17-461d-b369-57a2ace13803',null,'Equipment maintenance — bronchoscope',   'BF-1TH190 (Serial OLY-BF1TH190-002) removed from service for scheduled maintenance. Use BF-P190 or request loan scope.', 'unread'),
('291d5063-0d89-4078-a1f4-4e9667703a98','6b4233ed-0d17-461d-b369-57a2ace13803',null,'H.pylori positive — prescribe therapy', 'Priya Chaudhary (GI-10291) CLO test positive. Triple therapy prescribed and sent to pharmacy. Confirm patient counselled.', 'unread'),
('e30e8b54-c6da-473c-b516-e9fb65ecc141','6b4233ed-0d17-461d-b369-57a2ace13803',null,'NABH audit open — action required',     'NABH Q1 2026 internal audit documentation review due by Friday. GI and Cardiology departments have open items.', 'read'),
('5ed66f50-2b70-4839-9917-0e48d482754b','6b4233ed-0d17-461d-b369-57a2ace13803',null,'Upper GI bleed — Kavita Sharma active', 'Active UGI bleed procedure in GI Suite 2. Haemostasis team on standby. Blood bank alerted — 2 units packed cells available.', 'unread'),
('8c0a6ead-279f-43a3-b71a-8baa7ac26137','6b4233ed-0d17-461d-b369-57a2ace13803',null,'PAH confirmed — Sanjay Kulkarni',       'Right heart cath confirms Group 1 PAH — PVR 9 WU. Referral to PAH specialist clinic initiated. Patient counselled.', 'read')
ON CONFLICT (id) DO NOTHING;

-- ── 19. AUDIT LOGS (15 entries) ─────────────────────────────
INSERT INTO audit_logs (id, user_id, action, table_name, created_at) VALUES
('a7e0563d-ca07-4a84-bc45-44f6982cd09d',null,'create','organizations',   now()-interval'30 day'),
('680df9fd-e767-47b3-b685-12ad4c754ec4',null,'create','patients',        now()-interval'5 hour'),
('52b18ba8-5010-4fc7-aa84-35b9cfaf1a92',null,'create','procedures',      now()-interval'5 hour'),
('793e6560-23a9-4492-ad55-65f7dd6760f8',null,'create','procedures',      now()-interval'3 hour'),
('8629e3de-a796-407b-9250-87c90cd37e8c',null,'update','procedures',      now()-interval'3 hour'),
('4100a81d-8e8f-4e47-83c6-8dc01b643978',null,'create','reports',         now()-interval'2 hour 20 min'),
('03bd6f93-cc39-4c52-8681-3644fd1b5aee',null,'create','billing_codes',   now()-interval'2 hour 15 min'),
('bbc0bd91-524f-488f-9559-7c1eb02ff5fb',null,'update','procedures',      now()-interval'1 hour 30 min'),
('a6edfacf-4a37-4f0e-aed5-1e5bd1165f87',null,'create','consents',        now()-interval'45 min'),
('009e1bf6-870a-428f-ad1d-aca14537b358',null,'create','medications',     now()-interval'30 min'),
('c1138e25-25cc-42da-82e4-8b244d6fe611',null,'update','procedures',      now()-interval'20 min'),
('b7001209-a53f-49c0-b4d2-91cf3d57c978',null,'create','procedure_images',now()-interval'15 min'),
('70a95552-117a-4019-a0d4-e49b081b2626',null,'update','billing_codes',   now()-interval'10 min'),
('69957130-e7fa-43bd-a49c-d0b2460f2fd4',null,'create','quality_metrics', now()-interval'8 min'),
('7f00ef59-1ca8-4305-8267-2e2bf86e8b5d',null,'create','notifications',   now()-interval'5 min')
ON CONFLICT (id) DO NOTHING;

-- ── 20. CONTACT INQUIRIES (6) ────────────────────────────────
INSERT INTO contact_inquiries (id, name, email, organization, specialty, message, created_at) VALUES
('14b3239b-fa49-4c14-83e6-265fbf2cf529','Dr. Ramesh Patel',       'ramesh.patel@apolloahm.org',      'Multispeciality hospital',      'Gastroenterology','Requesting support for integrating colonoscopy templates with nursing workflow in GI Suite 2. Also need ERCP image capture integration.', now()-interval'1 day'),
('1de702db-7122-4b10-aeb2-fe94e6570212','Dr. Sunil Krishnaswamy', 'sunil.krishnaswamy@apolloahm.org', 'Multispeciality hospital',      'Pulmonology',     'BAL documentation template needs specimen tracking update. Also requesting EBUS-specific template for lymph node biopsy documentation.', now()-interval'8 hour'),
('1f188d49-032a-4b88-aa2e-c8d40f8023dc','Dr. Anand Bhatt',        'anand.bhatt@apolloahm.org',        'Multispeciality hospital',      'Cardiology',      'Quality metrics for cath lab should include contrast volume and fluoroscopy time per physician. Can we add a radiation dose field?', now()-interval'4 hour'),
('92cec8d9-9d4b-4023-a362-a2404fafdcd5','Dr. Priya Jaiswal',      'priya.jaiswal@medhelp.in',         'MedHelp Hospitals Surat',             'Gastroenterology','Interested in AI billing code suggestions for GI procedures. What is the pricing for the Professional tier?', now()-interval'2 day'),
('25e244ff-d72c-4764-b0cd-4c11e354d6bd','Mr. Kiran Desai',        'kiran.desai@sterling.in',          'Sterling Hospital Vadodara',          'Cardiology',      'Looking for EMR integration with our existing Epic HIS and cath lab haemodynamic reporting module. Timeline and implementation cost?', now()-interval'3 day'),
('00a4d6bf-66d1-4363-8792-a144863fc90d','Dr. Meena Krishnamurthy','meena.k@manipalhospitals.com',     'Manipal Hospital Bengaluru',          'Pulmonology',     'We have 3 bronchoscopy suites running 25 procedures/day. Interested in multi-suite scheduling view and equipment usage tracking.', now()-interval'5 day')
ON CONFLICT (id) DO NOTHING;
