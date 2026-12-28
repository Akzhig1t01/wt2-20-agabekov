INSERT INTO students (student_number, full_name) VALUES
 ('252301','Akzhigit Agabekov'),
 ('252302','Amina Sadykova'),
 ('252303','Dias Omarov'),
 ('252304','Dana Bekova'),
 ('252305','Arman Ilyasov')
ON CONFLICT (student_number) DO NOTHING;

INSERT INTO clubs (name, category, description, meeting_day, room, max_members) VALUES
 ('Programming Club','Technology','Practice coding and solve programming challenges.','Monday','C1.2',30),
 ('Robotics Club','Technology','Build small robots and explore electronics.','Tuesday','B2.4',20),
 ('Data Science Club','Science','Explore datasets and discuss analysis methods.','Wednesday','C2.1',24),
 ('Design Club','Arts','Share visual design projects and techniques.','Thursday','A3.3',18),
 ('Football Club','Sports','Train together and play friendly football games.','Friday','Sports Hall',26),
 ('Book Club','Arts','Read selected books and discuss them together.','Saturday','D1.5',16),
 ('Volunteer Team','Volunteering','Organise student activities and volunteer events.','Monday','A1.1',35),
 ('English Speaking Club','Other','Practice speaking English through discussions.','Wednesday','B1.3',22),
 ('Physics Society','Science','Discuss physics experiments and discoveries.','Thursday','C3.2',25),
 ('Chess Club','Sports','Play chess and study strategies together.','Sunday','D2.3',20)
ON CONFLICT DO NOTHING;

INSERT INTO memberships (student_id, club_id, role)
SELECT s.id, c.id, v.role FROM (VALUES
 ('252301','Programming Club','lead'),
 ('252302','Programming Club','member'),
 ('252303','Robotics Club','lead'),
 ('252304','Design Club','member'),
 ('252305','Chess Club','member')
) AS v(student_number, club_name, role)
JOIN students s ON s.student_number = v.student_number
JOIN clubs c ON c.name = v.club_name
ON CONFLICT (student_id, club_id) DO NOTHING;
