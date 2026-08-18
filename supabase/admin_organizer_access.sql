-- Allow Admins to act as Organizers across all tables

-- 1. Events (Insert)
DROP POLICY IF EXISTS "Organizers can insert events." ON events;
CREATE POLICY "Organizers and Admins can insert events" 
ON events FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND (role = 'organizer' OR role = 'admin')
  )
);

-- 2. Registrations (View)
-- Existing: "Registrations viewable by user or organizer." (checks organizer_id of event)
-- If Admin inserts event, their ID is organizer_id, so existing policy works for their own events.
-- BUT if Admin wants to view registrations for OTHER organizers' events, we need to broaden it.
DROP POLICY IF EXISTS "Registrations viewable by user or organizer." ON registrations;
CREATE POLICY "Registrations viewable by user, organizer, or admin" 
ON registrations FOR SELECT 
USING (
  auth.uid() = user_id 
  OR EXISTS (SELECT 1 FROM events WHERE id = event_id AND organizer_id = auth.uid())
  OR is_admin()
);

-- 3. Attendance (View & Insert)
DROP POLICY IF EXISTS "Attendance viewable by user or organizer." ON attendance;
CREATE POLICY "Attendance viewable by user, organizer, or admin" 
ON attendance FOR SELECT 
USING (
  auth.uid() = user_id 
  OR EXISTS (SELECT 1 FROM events WHERE id = event_id AND organizer_id = auth.uid())
  OR is_admin()
);

DROP POLICY IF EXISTS "Organizers can mark attendance." ON attendance;
CREATE POLICY "Organizers and Admins can mark attendance" 
ON attendance FOR INSERT 
WITH CHECK (
  EXISTS (SELECT 1 FROM events WHERE id = event_id AND organizer_id = auth.uid())
  OR is_admin()
);

-- 4. Feedback (View)
DROP POLICY IF EXISTS "Feedback viewable by user or organizer." ON feedback;
CREATE POLICY "Feedback viewable by user, organizer, or admin" 
ON feedback FOR SELECT 
USING (
  auth.uid() = user_id 
  OR EXISTS (SELECT 1 FROM events WHERE id = event_id AND organizer_id = auth.uid())
  OR is_admin()
);

-- 5. Volunteers (View, Insert, Update)
DROP POLICY IF EXISTS "Volunteers viewable by assigned user or organizer." ON volunteers;
CREATE POLICY "Volunteers viewable by assigned user, organizer, or admin" 
ON volunteers FOR SELECT 
USING (
  auth.uid() = user_id 
  OR EXISTS (SELECT 1 FROM events WHERE id = event_id AND organizer_id = auth.uid())
  OR is_admin()
);

DROP POLICY IF EXISTS "Organizers can recruit volunteers." ON volunteers;
CREATE POLICY "Organizers and Admins can recruit volunteers" 
ON volunteers FOR INSERT 
WITH CHECK (
  EXISTS (SELECT 1 FROM events WHERE id = event_id AND organizer_id = auth.uid())
  OR is_admin()
);

DROP POLICY IF EXISTS "Organizers can manage volunteers." ON volunteers;
CREATE POLICY "Organizers and Admins can manage volunteers" 
ON volunteers FOR UPDATE 
USING (
  EXISTS (SELECT 1 FROM events WHERE id = event_id AND organizer_id = auth.uid())
  OR is_admin()
);
