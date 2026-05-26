-- DawgDirectory baseline seed data.
-- This file contains only taxonomy and official source registrations.
-- It intentionally does not create fake staff records.

insert into data_sources (name, source_url, source_type)
values
  ('Louisiana Tech University Directory', 'https://www.latech.edu/directory/index.php', 'official_directory'),
  ('Louisiana Tech Contact Information', 'https://www.latech.edu/contact.php', 'department_page'),
  ('Louisiana Tech Registrar', 'https://www.latech.edu/academics/registrar-office/', 'department_page')
on conflict (source_url) do update set
  name = excluded.name,
  source_type = excluded.source_type,
  is_active = true;

insert into tags (name, slug, category, description)
values
  ('Advising', 'academic-advising', 'advising', 'Academic advising, degree planning, and course scheduling.'),
  ('Change Major', 'change-major', 'advising', 'Major changes, curriculum changes, and academic program routing.'),
  ('Scholarships', 'scholarships', 'financial', 'Scholarship eligibility, renewal, awards, and appeals.'),
  ('Financial Aid', 'financial-aid', 'financial', 'Aid questions, award packages, and student account routing.'),
  ('FAFSA', 'fafsa', 'financial', 'Federal aid application support and related student financial aid questions.'),
  ('Registration', 'registration', 'registration', 'Course registration, add/drop, holds, and enrollment support.'),
  ('Transcripts', 'transcripts', 'registration', 'Official transcript requests and records support.'),
  ('Graduation', 'graduation', 'registration', 'Graduation application, commencement, and completion records.'),
  ('Housing', 'housing', 'housing', 'Campus housing and residence life issues.'),
  ('Residential Life', 'residential-life', 'housing', 'Residence halls, room issues, and student housing operations.'),
  ('Parking', 'parking', 'parking', 'Parking permits, citations, and transportation questions.'),
  ('IT Support', 'it-support', 'it', 'Campus technology, accounts, Wi-Fi, and help desk routing.'),
  ('Cybersecurity', 'cybersecurity', 'it', 'Cybersecurity program and security-related academic routing.'),
  ('Career Services', 'career-services', 'career', 'Career advising, resumes, internships, and job search support.'),
  ('Graduate School', 'graduate-school', 'graduate', 'Graduate admissions, records, programs, and support.'),
  ('Student Health', 'student-health', 'health', 'Student health, counseling, and wellness routing.'),
  ('Tuition and Billing', 'tuition-billing', 'financial', 'Tuition, balances, fee payment, and billing questions.')
on conflict (slug) do update set
  name = excluded.name,
  category = excluded.category,
  description = excluded.description;
