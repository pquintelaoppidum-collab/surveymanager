-- ============================================================
-- Survey Manager - Seed Data
-- ============================================================
-- Run AFTER schema.sql to populate with sample data
-- ============================================================

-- ===== SURVEYS =====
INSERT INTO surveys (id, reference, name, description, status, event_name, event_id, responses_limit, languages, is_anonymous, start_date, end_date, created_at, updated_at) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'SRV-FR-2025-001', 'Satisfaction Event Paris', 'Post-event satisfaction survey for Paris Motor Show attendees', 'active', 'Paris Motor Show 2025', 'evt_123', 500, ARRAY['en','fr'], false, '2025-06-01', '2025-06-30', '2025-01-15T00:00:00Z', '2025-06-15T10:30:00Z'),
  ('a1000000-0000-0000-0000-000000000002', 'SRV-UK-2025-002', 'Test Drive Feedback London', 'Collect feedback from test drive participants at Goodwood', 'active', 'Goodwood Festival of Speed', 'evt_124', 300, ARRAY['en'], false, '2025-07-10', '2025-07-13', '2025-02-10T00:00:00Z', '2025-06-14T16:45:00Z'),
  ('a1000000-0000-0000-0000-000000000003', 'SRV-DE-2025-003', 'Pre-Event Registration Munich', 'Registration and preferences survey for Munich event', 'draft', 'Munich Auto Expo 2025', 'evt_125', 1000, ARRAY['en','de'], false, '2025-09-01', '2025-09-05', '2025-03-20T00:00:00Z', '2025-06-12T09:00:00Z'),
  ('a1000000-0000-0000-0000-000000000004', 'SRV-FR-2025-004', 'Lead Qualification Lyon', 'Qualify leads captured during Lyon dealership event', 'closed', 'Lyon Dealership Launch', 'evt_126', 200, ARRAY['fr'], false, '2025-03-15', '2025-03-20', '2025-01-05T00:00:00Z', '2025-05-30T14:20:00Z'),
  ('a1000000-0000-0000-0000-000000000005', 'SRV-IT-2025-005', 'Brand Perception Milan', 'Annual brand perception study for Italian market', 'paused', 'Milan Design Week', 'evt_127', 1000, ARRAY['en','it'], true, '2025-04-07', '2025-04-13', '2025-04-01T00:00:00Z', '2025-06-10T11:15:00Z');

-- ===== QUESTIONS (for survey 1) =====
INSERT INTO questions (id, survey_id, type, title, description, required, sort_order, options, config) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'nps', 'How likely are you to recommend this event to a friend or colleague?', 'Please rate on a scale of 0 to 10', true, 1, '[]', '{"min": 0, "max": 10, "lowLabel": "Not at all likely", "highLabel": "Extremely likely"}'),
  ('b1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'single_choice', 'How would you rate your overall satisfaction with the event?', 'Please select one option', true, 2, '[{"id":"opt_2a","value":"very_satisfied","label":"Very Satisfied"},{"id":"opt_2b","value":"satisfied","label":"Satisfied"},{"id":"opt_2c","value":"neutral","label":"Neutral"},{"id":"opt_2d","value":"dissatisfied","label":"Dissatisfied"},{"id":"opt_2e","value":"very_dissatisfied","label":"Very Dissatisfied"}]', '{"allowOther": false}'),
  ('b1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000001', 'multiple_choice', 'What did you enjoy most about the event?', 'Select all that apply', true, 3, '[{"id":"opt_3a","value":"vehicle_displays","label":"Vehicle displays"},{"id":"opt_3b","value":"test_drive","label":"Test drive experience"},{"id":"opt_3c","value":"staff_knowledge","label":"Staff knowledge"},{"id":"opt_3d","value":"location","label":"Location / venue"},{"id":"opt_3e","value":"food","label":"Food and beverages"},{"id":"opt_3f","value":"networking","label":"Networking opportunities"}]', '{"minSelections": 1, "maxSelections": 6}'),
  ('b1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000001', 'rating_stars', 'How would you rate the helpfulness of the staff?', 'Rate from 1 to 5 stars', true, 4, '[]', '{"min": 1, "max": 5, "labels": ["Poor", "Fair", "Good", "Very Good", "Excellent"]}'),
  ('b1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000001', 'text_long', 'Do you have any comments or suggestions for improvement?', 'Optional - share your thoughts', false, 5, '[]', '{"maxLength": 1000, "placeholder": "Type your comments here..."}'),
  ('b1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000001', 'dropdown', 'Which vehicle model interested you the most?', 'Select from the list', true, 6, '[{"id":"opt_6a","value":"range_rover","label":"Range Rover"},{"id":"opt_6b","value":"range_rover_sport","label":"Range Rover Sport"},{"id":"opt_6c","value":"defender","label":"Defender"},{"id":"opt_6d","value":"discovery","label":"Discovery"},{"id":"opt_6e","value":"evoque","label":"Range Rover Evoque"},{"id":"opt_6f","value":"velar","label":"Range Rover Velar"}]', '{"placeholder": "Select a vehicle..."}'),
  ('b1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000001', 'yes_no', 'Would you attend a similar event again in the future?', '', true, 7, '[]', '{}'),
  ('b1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000001', 'matrix', 'Please rate the following aspects of the event', 'Rate each aspect from 1 (Poor) to 5 (Excellent)', true, 8, '[]', '{"rows": [{"id":"row_1","label":"Organization"},{"id":"row_2","label":"Location"},{"id":"row_3","label":"Content"}], "columns": [{"id":"col_1","value":1,"label":"Poor"},{"id":"col_2","value":2,"label":"Fair"},{"id":"col_3","value":3,"label":"Good"},{"id":"col_4","value":4,"label":"Very Good"},{"id":"col_5","value":5,"label":"Excellent"}]}');

-- ===== RESPONSES (10 sample responses for survey 1) =====
INSERT INTO responses (id, survey_id, participant_name, participant_email, status, started_at, completed_at, duration, score, device) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Jean Dupont', 'jean.dupont@email.com', 'completed', '2025-06-01T08:00:00Z', '2025-06-01T08:07:00Z', 420, 110, 'mobile'),
  ('c1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'Marie Martin', 'marie.martin@email.com', 'completed', '2025-06-02T09:07:00Z', '2025-06-02T09:13:20Z', 380, 95, 'desktop'),
  ('c1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000001', 'Pierre Bernard', 'pierre.bernard@email.com', 'completed', '2025-06-03T10:14:00Z', '2025-06-03T10:22:30Z', 510, 120, 'tablet'),
  ('c1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000001', 'Sophie Petit', 'sophie.petit@email.com', 'completed', '2025-06-04T11:21:00Z', '2025-06-04T11:25:50Z', 290, 85, 'mobile'),
  ('c1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000001', 'Lucas Robert', 'lucas.robert@email.com', 'abandoned', '2025-06-05T12:28:00Z', NULL, 120, 60, 'desktop'),
  ('c1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000001', 'Emma Richard', 'emma.richard@email.com', 'completed', '2025-06-06T08:35:00Z', '2025-06-06T08:42:30Z', 450, 115, 'mobile'),
  ('c1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000001', 'Thomas Durand', 'thomas.durand@email.com', 'completed', '2025-06-07T09:42:00Z', '2025-06-07T09:48:00Z', 360, 95, 'mobile'),
  ('c1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000001', 'Camille Leroy', 'camille.leroy@email.com', 'completed', '2025-06-08T10:49:00Z', '2025-06-08T10:58:00Z', 540, 120, 'desktop'),
  ('c1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000001', 'Nicolas Moreau', 'nicolas.moreau@email.com', 'completed', '2025-06-09T11:56:00Z', '2025-06-09T12:01:10Z', 310, 85, 'tablet'),
  ('c1000000-0000-0000-0000-000000000010', 'a1000000-0000-0000-0000-000000000001', 'Julie Simon', 'julie.simon@email.com', 'abandoned', '2025-06-10T08:03:00Z', NULL, 90, 35, 'mobile');

-- ===== RESPONSE ANSWERS =====
-- Response 1 (Jean Dupont)
INSERT INTO response_answers (response_id, question_id, value) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', '9'),
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000002', '"very_satisfied"'),
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000003', '["vehicle_displays","test_drive","staff_knowledge"]'),
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000004', '5'),
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000005', '"Excellent event, very well organized!"'),
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000006', '"range_rover"'),
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000007', 'true'),
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000008', '{"row_1":5,"row_2":4,"row_3":5}');

-- Response 2 (Marie Martin)
INSERT INTO response_answers (response_id, question_id, value) VALUES
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000001', '8'),
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000002', '"satisfied"'),
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000003', '["test_drive","location","food"]'),
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000004', '4'),
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000005', '"Great experience overall, would love more test drive time."'),
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000006', '"defender"'),
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000007', 'true'),
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000008', '{"row_1":4,"row_2":4,"row_3":4}');

-- Response 3 (Pierre Bernard)
INSERT INTO response_answers (response_id, question_id, value) VALUES
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000001', '10'),
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000002', '"very_satisfied"'),
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000003', '["vehicle_displays","test_drive","staff_knowledge","location"]'),
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000004', '5'),
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000005', '"Perfect venue and amazing vehicle lineup."'),
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000006', '"range_rover_sport"'),
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000007', 'true'),
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000008', '{"row_1":5,"row_2":5,"row_3":5}');

-- Response 4 (Sophie Petit)
INSERT INTO response_answers (response_id, question_id, value) VALUES
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000001', '7'),
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000002', '"satisfied"'),
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000003', '["vehicle_displays","food"]'),
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000004', '4'),
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000005', '"Good event but parking was a bit challenging."'),
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000006', '"evoque"'),
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000007', 'true'),
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000008', '{"row_1":4,"row_2":3,"row_3":4}');

-- Response 6 (Emma Richard)
INSERT INTO response_answers (response_id, question_id, value) VALUES
  ('c1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000001', '9'),
  ('c1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000002', '"very_satisfied"'),
  ('c1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000003', '["vehicle_displays","test_drive","staff_knowledge","networking"]'),
  ('c1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000004', '5'),
  ('c1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000005', '"Absolutely fantastic! The staff were incredibly helpful."'),
  ('c1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000006', '"velar"'),
  ('c1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000007', 'true'),
  ('c1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000008', '{"row_1":5,"row_2":5,"row_3":5}');

-- Response 7 (Thomas Durand)
INSERT INTO response_answers (response_id, question_id, value) VALUES
  ('c1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000001', '8'),
  ('c1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000002', '"satisfied"'),
  ('c1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000003', '["test_drive","food","networking"]'),
  ('c1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000004', '4'),
  ('c1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000005', '"Nice event, food could be improved."'),
  ('c1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000006', '"discovery"'),
  ('c1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000007', 'true'),
  ('c1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000008', '{"row_1":4,"row_2":4,"row_3":3}');

-- Response 8 (Camille Leroy)
INSERT INTO response_answers (response_id, question_id, value) VALUES
  ('c1000000-0000-0000-0000-000000000008', 'b1000000-0000-0000-0000-000000000001', '10'),
  ('c1000000-0000-0000-0000-000000000008', 'b1000000-0000-0000-0000-000000000002', '"very_satisfied"'),
  ('c1000000-0000-0000-0000-000000000008', 'b1000000-0000-0000-0000-000000000003', '["vehicle_displays","test_drive","staff_knowledge","location","food"]'),
  ('c1000000-0000-0000-0000-000000000008', 'b1000000-0000-0000-0000-000000000004', '5'),
  ('c1000000-0000-0000-0000-000000000008', 'b1000000-0000-0000-0000-000000000005', '"One of the best automotive events I have attended."'),
  ('c1000000-0000-0000-0000-000000000008', 'b1000000-0000-0000-0000-000000000006', '"range_rover"'),
  ('c1000000-0000-0000-0000-000000000008', 'b1000000-0000-0000-0000-000000000007', 'true'),
  ('c1000000-0000-0000-0000-000000000008', 'b1000000-0000-0000-0000-000000000008', '{"row_1":5,"row_2":5,"row_3":5}');

-- Response 9 (Nicolas Moreau)
INSERT INTO response_answers (response_id, question_id, value) VALUES
  ('c1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000001', '7'),
  ('c1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000002', '"satisfied"'),
  ('c1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000003', '["vehicle_displays","test_drive"]'),
  ('c1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000004', '4'),
  ('c1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000005', '"Decent event with good vehicle selection."'),
  ('c1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000006', '"defender"'),
  ('c1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000007', 'true'),
  ('c1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000008', '{"row_1":4,"row_2":3,"row_3":4}');

-- ===== TEMPLATES =====
INSERT INTO templates (name, description, question_count, category, icon) VALUES
  ('Post-Event Satisfaction', 'Comprehensive satisfaction survey for post-event feedback collection', 8, 'Satisfaction', 'ClipboardCheck'),
  ('Test Drive Feedback', 'Collect detailed feedback from test drive participants', 6, 'Feedback', 'Car'),
  ('Lead Qualification', 'Qualify and score leads captured during events', 7, 'Lead Gen', 'UserCheck'),
  ('Pre-Event Registration', 'Gather attendee information and preferences before the event', 5, 'Registration', 'FileEdit');

-- Update survey stats after seeding responses
UPDATE surveys SET responses_count = 10, completion_rate = 80.00 WHERE id = 'a1000000-0000-0000-0000-000000000001';
