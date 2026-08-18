-- 1. Enable 'admin' role in the database
-- The existing schema likely restricts roles to just 'organizer' and 'participant'.
-- We need to update the constraint to allow 'admin'.

ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('organizer', 'participant', 'admin'));

-- 2. Create a specific function to check for admin status securely
-- This avoids infinite recursion issues in RLS policies
CREATE OR REPLACE FUNCTION is_admin() 
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Grant Admins permission to manage users
-- Allow Admins to UPDATE any profile (to change roles)
CREATE POLICY "Admins can update any profile" 
ON profiles 
FOR UPDATE 
USING (is_admin());

-- Allow Admins to VIEW all profiles (already covered by public policy, but good to be explicit for sensitive data later)
-- CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (is_admin());

-- 4. (Optional) Grant Admins permission to manage events/content
CREATE POLICY "Admins can update any event" ON events FOR UPDATE USING (is_admin());
CREATE POLICY "Admins can delete any event" ON events FOR DELETE USING (is_admin());

-- INSTRUCTIONS:
-- 1. Copy the SQL above and run it in your Supabase SQL Editor.
-- 2. Go to the Table Editor -> 'profiles' table.
-- 3. Find your user row.
-- 4. Manually change your 'role' from 'participant' to 'admin'.
-- 5. Sign out and sign back in to access the Admin Dashboard.
