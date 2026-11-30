-- OPTIONAL: starter courses so your website is not empty on day one.
-- Run in the Supabase SQL Editor AFTER schema.sql. Everything here can be edited
-- or deleted later from Admin -> Courses. No prices are set (they show as "Contact us for fee").

insert into public.courses
  (slug, title, category, target_exam, short_description, description, who_should_join,
   topics, syllabus, duration, schedule, teaching_format, currency, status, is_published, is_featured, sort_order)
values
  ('grade-11-chemistry', 'Grade 11 Chemistry', 'School', 'Grade 11',
   'Build a strong foundation in physical, organic and inorganic chemistry.',
   'A structured live-online programme that develops conceptual clarity in Grade 11 Chemistry with regular practice and doubt-solving.',
   'Grade 11 students who want clear concepts and steady exam preparation.',
   E'Some Basic Concepts of Chemistry\nStructure of Atom\nChemical Bonding\nThermodynamics\nEquilibrium',
   null,
   '1 academic year', null,
   'Live online classes on Zoom', 'AED', 'available', true, true, 1),

  ('grade-12-chemistry', 'Grade 12 Chemistry', 'School', 'Grade 12',
   'Board-exam focused Chemistry with concept clarity and regular revision.',
   'A structured live-online programme for Grade 12 Chemistry covering the full year with practice and revision.',
   'Grade 12 students preparing for board examinations.',
   E'Solutions\nElectrochemistry\nChemical Kinetics\nCoordination Compounds\nOrganic Chemistry',
   null,
   '1 academic year', null,
   'Live online classes on Zoom', 'AED', 'available', true, true, 2),

  ('jee-chemistry', 'JEE Chemistry', 'Entrance Exam', 'JEE',
   'Concept-driven Chemistry preparation for JEE aspirants.',
   'Live online Chemistry classes designed around the JEE syllabus, with problem-solving practice and doubt sessions.',
   'Students preparing for JEE Main and Advanced.',
   E'Physical Chemistry\nOrganic Chemistry\nInorganic Chemistry\nProblem-solving practice',
   null, '1-2 years', null,
   'Live online classes on Zoom', 'INR', 'available', true, true, 3),

  ('neet-chemistry', 'NEET Chemistry', 'Entrance Exam', 'NEET',
   'Focused Chemistry preparation for NEET aspirants.',
   'Live online Chemistry classes aligned with the NEET syllabus, with revision and question practice.',
   'Students preparing for NEET.',
   E'Physical Chemistry\nOrganic Chemistry\nInorganic Chemistry\nRevision and practice',
   null, '1-2 years', null,
   'Live online classes on Zoom', 'INR', 'available', true, true, 4)
on conflict (slug) do nothing;
