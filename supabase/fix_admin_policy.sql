-- SAFE ADMIN SETUP SCRIPT
-- Run this if you encountered errors with the previous script.

-- 1. Update Role Constraints (Idempotent-ish via DROP IF EXISTS)
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('organizer', 'participant', 'admin'));

-- 2. Update Admin Check Function (Idempotent)
CREATE OR REPLACE FUNCTION is_admin() 
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Update Policies (Drop first to avoid "already exists" error)
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;
CREATE POLICY "Admins can update any profile" ON profiles FOR UPDATE USING (is_admin());

DROP POLICY IF EXISTS "Admins can update any event" ON events;
CREATE POLICY "Admins can update any event" ON events FOR UPDATE USING (is_admin());

DROP POLICY IF EXISTS "Admins can delete any event" ON events;
CREATE POLICY "Admins can delete any event" ON events FOR DELETE USING (is_admin());

-- 4. Verification (Optional - just to show it worked)
-- SELECT * FROM pg_policies WHERE policyname LIKE 'Admins%';
